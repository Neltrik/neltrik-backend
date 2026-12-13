import type { TransactionContext } from "@/shared/transaction";

import type { File } from "../../entities";
import type { FilePurpose, FindManyFilesParams } from "../../types";

export abstract class FileRepository {
    abstract create(file: File, context?: TransactionContext): Promise<void>;
    abstract update(file: File, context?: TransactionContext): Promise<void>;
    abstract findById(id: string): Promise<File | null>;
    abstract findByResource(tenantId: string, resourceType: string, resourceId: string): Promise<File[]>;
    abstract findByResourceAndPurpose(
        tenantId: string,
        resourceType: string,
        resourceId: string,
        purpose: FilePurpose,
    ): Promise<File | null>;
    abstract findMany(params: FindManyFilesParams): Promise<File[]>;
    abstract findAllByTenant(tenantId: string): Promise<File[]>;
    abstract findDeletedBefore(tenantId: string, before: Date): Promise<File[]>;
    abstract findReadyForRescan(tenantId: string, before: Date): Promise<File[]>;
    abstract sumSize(): Promise<number>;
}
