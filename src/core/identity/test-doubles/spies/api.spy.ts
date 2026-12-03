import { type AuditApi, type CreateAuditEventResultDto } from "@/core/audit/api";

export class AuditApiSpy {
    public record = jest.fn<Promise<void>, [CreateAuditEventResultDto]>();
    public recordWithFn: AuditApi["recordWithFn"] = jest.fn(
        async <T>(_input: Omit<CreateAuditEventResultDto, "status">, fn: () => Promise<T>): Promise<T> => {
            return fn();
        },
    );
}
