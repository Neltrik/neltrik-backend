import { File } from "../../../../domain/entities";
import { FileNotFoundError } from "../../../../domain/errors";
import { FileVersion } from "../../../../domain/value-objects";
import { FileRepositorySpy } from "../../../../test-doubles";
import { DeleteFileUseCase } from "./index";

const makeFile = (): File => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    const version = FileVersion.createInitial({
        name: "document",
        extension: "pdf",
        mimeType: "application/pdf",
        storageKey: "files/file-id/v1/document.pdf",
        size: 1024,
        checksum: "checksum",
        createdAt,
    });
    return File.restore({
        id: "file-id",
        tenantId: "tenant-id",
        ownerId: "owner-id",
        name: "document",
        extension: "pdf",
        mimeType: "application/pdf",
        size: 1024,
        purpose: "DOCUMENT",
        resourceType: "USER",
        resourceId: "resource-id",
        versions: [version],
        version: 0,
        status: "READY",
        createdAt,
        updatedAt: createdAt,
        deletedAt: null,
    });
};

describe("DeleteFileUseCase", () => {
    const makeSut = () => {
        const fileRepository = new FileRepositorySpy();
        fileRepository.findById.mockResolvedValue(makeFile());
        const useCase = new DeleteFileUseCase(fileRepository);
        return { useCase, fileRepository };
    };

    it("should delete a file successfully when it exists", async () => {
        const { useCase, fileRepository } = makeSut();
        await expect(useCase.execute("file-id")).resolves.toEqual({ id: "file-id" });
        expect(fileRepository.findById).toHaveBeenCalledWith("file-id");
        expect(fileRepository.update).toHaveBeenCalledTimes(1);
    });

    it("should mark the file as deleted before updating it", async () => {
        const { useCase, fileRepository } = makeSut();
        await useCase.execute("file-id");
        const updateCall = fileRepository.update.mock.calls.at(0);
        expect(updateCall).toBeDefined();
        expect(updateCall?.[0].deletedAt).toBeInstanceOf(Date);
    });

    it("should throw FileNotFoundError when file does not exist", async () => {
        const { useCase, fileRepository } = makeSut();
        fileRepository.findById.mockResolvedValue(null);
        await expect(useCase.execute("file-id")).rejects.toThrow(FileNotFoundError);
        expect(fileRepository.findById).toHaveBeenCalledWith("file-id");
        expect(fileRepository.update).not.toHaveBeenCalled();
    });

    it("should propagate file repository errors when finding the file", async () => {
        const { useCase, fileRepository } = makeSut();
        fileRepository.findById.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute("file-id")).rejects.toThrow("Database error");
        expect(fileRepository.update).not.toHaveBeenCalled();
    });

    it("should propagate file repository errors when updating the file", async () => {
        const { useCase, fileRepository } = makeSut();
        fileRepository.update.mockRejectedValue(new Error("File update failed"));
        await expect(useCase.execute("file-id")).rejects.toThrow("File update failed");
        expect(fileRepository.update).toHaveBeenCalledTimes(1);
    });
});
