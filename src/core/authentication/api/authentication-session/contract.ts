export abstract class AuthenticationSessionApi {
    public abstract revokeAllSessions(accountId: string): Promise<void>;
}
