import { type AuditApi, type CreateAuditEventInput } from "@/core/audit/api";

export class AuditApiSpy {
    public record = jest.fn<Promise<void>, [CreateAuditEventInput]>();
    public recordWithFn: AuditApi["recordWithFn"] = jest.fn(
        async <T>(_input: Omit<CreateAuditEventInput, "status">, fn: () => Promise<T>): Promise<T> => {
            return fn();
        },
    );
}
