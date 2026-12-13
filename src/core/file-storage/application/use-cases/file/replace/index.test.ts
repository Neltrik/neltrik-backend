import { StorageLimitExceededError } from "@/shared/errors";
import type { OutboxRepository } from "@/shared/outbox";

import { File } from "../../../../domain/entities";
import { FileNotFoundError, InvalidFileStatusError } from "../../../../domain/errors";
import { FileVersion } from "../../../../domain/value-objects";
import {
    ChecksumGeneratorSpy,
    FileRepositorySpy,
    FileStoragePortSpy,
    TenantSubscriptionApiSpy,
    TransactionManagerSpy,
} from "../../../../test-doubles";
import { CompensatingOperationService } from "../../../compensation";
import { FileValidationService } from "../../../validation";
import { ReplaceFileUseCase } from "./index";
import type { ReplaceFileInput } from "./input";

const makeInput = (): ReplaceFileInput => ({
    fileId: "file-id",
    name: "document-v2.pdf",
    extension: "pdf",
    mimeType: "application/pdf",
    size: 2048,
    buffer: Buffer.from("new-file-content"),
});

const makeFile = (): File => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    const version = FileVersion.createInitial({
        storageKey: "tenants/tenant-id/files/file-id/v1/document.pdf",
        size: 1024,
        checksum: "checksum-123",
        createdAt,
        name: "document.pdf",
        extension: "pdf",
        mimeType: "application/pdf",
    });

    const file = File.create({
        id: "file-id",
        tenantId: "tenant-id",
        ownerId: "owner-id",
        name: "document.pdf",
        extension: "pdf",
        mimeType: "application/pdf",
        size: 1024,
        purpose: "DOCUMENT",
        resourceType: "USER",
        resourceId: "resource-id",
        versions: [version],
        createdAt,
    });
    file.markReady();
    return file;
};

describe("ReplaceFileUseCase", () => {
    const makeSut = () => {
        const outboxRepository: jest.Mocked<OutboxRepository> = {
            create: jest.fn().mockResolvedValue(undefined),
            findPending: jest.fn().mockResolvedValue([]),
            markProcessed: jest.fn().mockResolvedValue(undefined),
            markFailed: jest.fn().mockResolvedValue(undefined),
        };
        const tenantSubscriptionApi = new TenantSubscriptionApiSpy();
        tenantSubscriptionApi.get.mockResolvedValue({
            storageBytes: 10_000,
        } as Awaited<ReturnType<TenantSubscriptionApiSpy["get"]>>);
        const transactionManager = new TransactionManagerSpy();
        const checksumGenerator = new ChecksumGeneratorSpy();
        checksumGenerator.generate.mockResolvedValue("new-checksum");
        const fileRepository = new FileRepositorySpy();
        fileRepository.sumSize.mockResolvedValue(1024);
        const storagePort = new FileStoragePortSpy();
        const fileValidationService = new FileValidationService({
            detect: jest.fn().mockResolvedValue("application/pdf"),
        });
        jest.spyOn(fileValidationService, "validate").mockResolvedValue(undefined);
        const useCase = new ReplaceFileUseCase(
            tenantSubscriptionApi,
            outboxRepository,
            transactionManager,
            checksumGenerator,
            fileRepository,
            storagePort,
            new CompensatingOperationService(),
            fileValidationService,
        );
        return {
            useCase,
            outboxRepository,
            tenantSubscriptionApi,
            transactionManager,
            checksumGenerator,
            fileRepository,
            storagePort,
            fileValidationService,
        };
    };

    it("should replace the file successfully", async () => {
        const { useCase, fileRepository, storagePort, transactionManager, outboxRepository } = makeSut();
        fileRepository.findById.mockResolvedValue(makeFile());
        const result = await useCase.execute(makeInput());
        expect(storagePort.upload).toHaveBeenCalledWith(
            "tenants/tenant-id/files/file-id/v2/document-v2.pdf",
            Buffer.from("new-file-content"),
            "application/pdf",
        );
        expect(fileRepository.update).toHaveBeenCalledTimes(1);
        expect(transactionManager.executeCalls).toBe(1);
        expect(outboxRepository.create).toHaveBeenCalledWith(
            { eventType: "FILE_SCAN", payload: { tenantId: "tenant-id", fileId: "file-id", version: 2 } },
            expect.anything(),
        );
        expect(result).toMatchObject({
            id: "file-id",
            tenantId: "tenant-id",
            ownerId: "owner-id",
            name: "document-v2.pdf",
            status: "PENDING",
        });
    });

    it("should throw FileNotFoundError when file does not exist", async () => {
        const { useCase, fileRepository, storagePort } = makeSut();
        fileRepository.findById.mockResolvedValue(null);
        await expect(useCase.execute(makeInput())).rejects.toThrow(FileNotFoundError);
        expect(storagePort.upload).not.toHaveBeenCalled();
    });

    it("should throw InvalidFileStatusError when file is pending", async () => {
        const { useCase, fileRepository, storagePort } = makeSut();
        const file = File.create({
            id: "file-id",
            tenantId: "tenant-id",
            ownerId: "owner-id",
            name: "document.pdf",
            extension: "pdf",
            mimeType: "application/pdf",
            size: 1024,
            purpose: "DOCUMENT",
            resourceType: "USER",
            resourceId: "resource-id",
            versions: [makeFile().getLatestVersion()!],
            createdAt: new Date("2025-01-01T00:00:00.000Z"),
        });
        fileRepository.findById.mockResolvedValue(file);
        await expect(useCase.execute(makeInput())).rejects.toThrow(InvalidFileStatusError);
        expect(storagePort.upload).not.toHaveBeenCalled();
    });

    it("should throw StorageLimitExceededError when storage limit is exceeded", async () => {
        const { useCase, fileRepository, tenantSubscriptionApi, storagePort } = makeSut();
        fileRepository.findById.mockResolvedValue(makeFile());
        fileRepository.sumSize.mockResolvedValue(9000);
        await expect(useCase.execute(makeInput())).rejects.toThrow(StorageLimitExceededError);
        expect(tenantSubscriptionApi.get).toHaveBeenCalledWith("tenant-id");
        expect(fileRepository.sumSize).toHaveBeenCalledTimes(1);
        expect(storagePort.upload).not.toHaveBeenCalled();
    });

    it("should allow replacement when storage limit is not exceeded", async () => {
        const { useCase, fileRepository, storagePort } = makeSut();
        fileRepository.findById.mockResolvedValue(makeFile());
        fileRepository.sumSize.mockResolvedValue(5000);
        await useCase.execute(makeInput());
        expect(storagePort.upload).toHaveBeenCalledTimes(1);
    });

    it("should skip storage validation when storage is unlimited", async () => {
        const { useCase, fileRepository, tenantSubscriptionApi, storagePort } = makeSut();
        fileRepository.findById.mockResolvedValue(makeFile());
        tenantSubscriptionApi.get.mockResolvedValue({
            storageBytes: null,
        } as Awaited<ReturnType<TenantSubscriptionApiSpy["get"]>>);
        await useCase.execute(makeInput());
        expect(fileRepository.sumSize).not.toHaveBeenCalled();
        expect(storagePort.upload).toHaveBeenCalledTimes(1);
    });

    it("should propagate subscription API errors", async () => {
        const { useCase, fileRepository, tenantSubscriptionApi, storagePort } = makeSut();
        fileRepository.findById.mockResolvedValue(makeFile());
        tenantSubscriptionApi.get.mockRejectedValue(new Error("Subscription unavailable"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Subscription unavailable");
        expect(storagePort.upload).not.toHaveBeenCalled();
    });

    it("should pass the correct data to the file validator", async () => {
        const { useCase, fileRepository, fileValidationService } = makeSut();
        const input = makeInput();
        fileRepository.findById.mockResolvedValue(makeFile());
        await useCase.execute(input);
        expect(fileValidationService.validate).toHaveBeenCalledWith({
            purpose: "DOCUMENT",
            mimeType: input.mimeType,
            extension: input.extension,
            size: input.size,
            buffer: input.buffer,
        });
    });

    it("should propagate validation errors", async () => {
        const { useCase, fileRepository, fileValidationService, storagePort } = makeSut();
        fileRepository.findById.mockResolvedValue(makeFile());
        jest.spyOn(fileValidationService, "validate").mockRejectedValue(new Error("Invalid file"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Invalid file");
        expect(storagePort.upload).not.toHaveBeenCalled();
    });

    it("should compensate uploaded file when outbox creation fails", async () => {
        const { useCase, fileRepository, storagePort, outboxRepository } = makeSut();
        fileRepository.findById.mockResolvedValue(makeFile());
        outboxRepository.create.mockRejectedValue(new Error("Outbox unavailable"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Outbox unavailable");
        expect(storagePort.upload).toHaveBeenCalledTimes(1);
        expect(storagePort.delete).toHaveBeenCalledWith("tenants/tenant-id/files/file-id/v2/document-v2.pdf");
    });

    it("should generate checksum using input buffer", async () => {
        const { useCase, fileRepository, checksumGenerator } = makeSut();
        const input = makeInput();
        fileRepository.findById.mockResolvedValue(makeFile());
        await useCase.execute(input);
        expect(checksumGenerator.generate).toHaveBeenCalledWith(input.buffer);
        expect(checksumGenerator.generate).toHaveBeenCalledTimes(1);
    });

    it("should throw InvalidFileStatusError when file has no latest version", async () => {
        const { useCase, fileRepository, storagePort } = makeSut();
        const file = makeFile();
        jest.spyOn(file, "getLatestVersion").mockReturnValue(null);
        fileRepository.findById.mockResolvedValue(file);
        await expect(useCase.execute(makeInput())).rejects.toThrow(InvalidFileStatusError);
        expect(storagePort.upload).not.toHaveBeenCalled();
    });
});
