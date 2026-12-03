import { type CreateAuditEventResultDto } from "./result.dto";

export abstract class AuditApi {
    public abstract record(input: CreateAuditEventResultDto): void;
    public abstract recordWithFn<T>(input: Omit<CreateAuditEventResultDto, "status">, fn: () => Promise<T>): Promise<T>;
}
