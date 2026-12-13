import { Injectable } from "@nestjs/common";

import { TenantSubscriptionApi } from "@/core/billing/api";
import { StorageLimitExceededError } from "@/shared/errors";
import { OutboxRepository } from "@/shared/outbox";
import { TransactionManager } from "@/shared/transaction";

import { File } from "../../../../domain/entities";
import { FileNotFoundError, InvalidFileStatusError } from "../../../../domain/errors";
import { ChecksumGenerator, FileRepository, FileStoragePort } from "../../../../domain/interfaces";
import { FileVersion } from "../../../../domain/value-objects";
import { CompensatingOperationService } from "../../../compensation";
import { FileValidationService } from "../../../validation";
import { ReplaceFileInput } from "./input";
import { ReplaceFileOutput } from "./output";

interface PreparedReplace {
    checksum: string;
    storageKey: string;
    nextVersion: number;
}

@Injectable()
export class ReplaceFileUseCase {
    constructor(
        private readonly tenantSubscriptionApi: TenantSubscriptionApi,
        private readonly outboxRepository: OutboxRepository,
        private readonly transactionManager: TransactionManager,
        private readonly checksumGenerator: ChecksumGenerator,
        private readonly fileRepository: FileRepository,
        private readonly storagePort: FileStoragePort,
        private readonly compensatingOperation: CompensatingOperationService,
        private readonly fileValidationService: FileValidationService,
    ) {}

    public async execute(input: ReplaceFileInput): Promise<ReplaceFileOutput> {
        const file = await this.findAndValidate(input);
        const prepared = await this.prepare(input, file);
        const updated = await this.uploadAndPersist(input, file, prepared);
        return this.toOutput(updated);
    }

    private async findAndValidate(input: ReplaceFileInput): Promise<File> {
        const file = await this.fileRepository.findById(input.fileId);
        if (!file) {
            throw new FileNotFoundError();
        }
        if (!file.isReady() && !file.isInfected()) {
            throw new InvalidFileStatusError();
        }
        await this.fileValidationService.validate({
            purpose: file.purpose,
            mimeType: input.mimeType,
            extension: input.extension,
            size: input.size,
            buffer: input.buffer,
        });
        await this.ensureStorageLimitNotExceeded(file.tenantId, input.size);
        return file;
    }

    private async ensureStorageLimitNotExceeded(tenantId: string, newSize: number): Promise<void> {
        const plan = await this.tenantSubscriptionApi.get(tenantId);
        if (plan.storageBytes === null) {
            return;
        }
        const usedBytes = await this.fileRepository.sumSize();
        if (usedBytes + newSize > plan.storageBytes) {
            throw new StorageLimitExceededError();
        }
    }

    private async prepare(input: ReplaceFileInput, file: File): Promise<PreparedReplace> {
        const checksum = await this.checksumGenerator.generate(input.buffer);
        const latest = file.getLatestVersion();
        if (!latest) {
            throw new InvalidFileStatusError();
        }
        const nextVersion = latest.getVersion() + 1;
        const storageKey = `tenants/${file.tenantId}/files/${file.id}/v${nextVersion}/${input.name}`;
        return { checksum, storageKey, nextVersion };
    }

    private async uploadAndPersist(input: ReplaceFileInput, file: File, prepared: PreparedReplace): Promise<File> {
        return this.compensatingOperation.execute(
            () => this.storagePort.upload(prepared.storageKey, input.buffer, input.mimeType),
            () => this.storagePort.delete(prepared.storageKey),
            async () => this.persistAndEnqueue(input, file, prepared),
        );
    }

    private async persistAndEnqueue(input: ReplaceFileInput, file: File, prepared: PreparedReplace): Promise<File> {
        return this.transactionManager.execute(async (context) => {
            const now = new Date();
            const version = FileVersion.create({
                version: prepared.nextVersion,
                name: input.name,
                extension: input.extension,
                mimeType: input.mimeType,
                storageKey: prepared.storageKey,
                size: input.size,
                checksum: prepared.checksum,
                scans: [],
                createdAt: now,
            });
            file.addVersion(version);
            await this.fileRepository.update(file, context);
            await this.outboxRepository.create(
                {
                    eventType: "FILE_SCAN",
                    payload: { tenantId: file.tenantId, fileId: file.id, version: prepared.nextVersion },
                },
                context,
            );
            return file;
        });
    }

    private toOutput(file: File): ReplaceFileOutput {
        return {
            id: file.id,
            tenantId: file.tenantId,
            ownerId: file.ownerId,
            name: file.name,
            extension: file.extension,
            mimeType: file.mimeType,
            size: file.size,
            purpose: file.purpose,
            status: file.status,
            resourceType: file.resourceType,
            resourceId: file.resourceId,
            createdAt: file.createdAt,
            updatedAt: file.updatedAt,
            deletedAt: file.deletedAt,
        };
    }
}
