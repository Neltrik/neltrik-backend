import { type AuditApi, type CreateAuditEventResultDto } from "@/core/audit/api";
import { AuthenticationSessionApi } from "@/core/authentication/api";
import { NotificationApi, type SendNotificationDto } from "@/core/notifications/api";

export class AuditApiSpy {
    public record = jest.fn<Promise<void>, [CreateAuditEventResultDto]>();
    public recordWithFn: AuditApi["recordWithFn"] = jest.fn(
        async <T>(_input: Omit<CreateAuditEventResultDto, "status">, fn: () => Promise<T>): Promise<T> => {
            return fn();
        },
    );
}

export class AuthenticationSessionApiSpy extends AuthenticationSessionApi {
    public revokeAllSessions = jest.fn<Promise<void>, [string]>();
}

export class NotificationApiSpy extends NotificationApi {
    public send = jest.fn<Promise<string | null>, [SendNotificationDto]>();
    public countEmails = jest.fn<Promise<number>, [void]>();
}

// JobSchedulerSpy,
