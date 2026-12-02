import { AuthenticationAccount, AuthenticationSession } from "../../../../domain/entities";
import {
    AuthenticationAccountNotFoundError,
    SessionExpiredError,
    SessionNotFoundError,
    SessionRevokedError,
} from "../../../../domain/errors";
import { ExpirationDate, PasswordHash } from "../../../../domain/value-objects";
import {
    AuthenticationAccountRepositorySpy,
    AuthenticationSessionRepositorySpy,
    UserApiSpy,
} from "../../../../test-doubles";
import { ValidateSessionUseCase } from "./index";

describe("ValidateSessionUseCase", () => {
    const makeSut = () => {
        const userApi = new UserApiSpy();
        userApi.getUserById.mockResolvedValue({
            id: "user-id",
            tenantId: "tenant-id",
            createdAt: new Date(),
            email: "john@company.com",
            firstName: "John",
            lastName: "Doe",
            status: "ACTIVE",
            suspendedAt: null,
            updatedAt: new Date(),
            isPlatformAdmin: true,
        });
        const account = AuthenticationAccount.create({
            id: "account-id",
            userId: "user-id",
            email: "john@company.com",
            provider: "email-password",
            createdAt: new Date(),
            passwordHash: PasswordHash.create("hashed-password"),
            updatedAt: new Date(),
        });
        const accountRepository = new AuthenticationAccountRepositorySpy();
        accountRepository.findById.mockResolvedValue(account);
        const sessionRepository = new AuthenticationSessionRepositorySpy();
        const session = AuthenticationSession.create({
            id: "session-id",
            authenticationAccountId: "account-id",
            ownerId: "user-id",
            refreshTokenHash: "refresh-token-hash",
            expiresAt: ExpirationDate.create(new Date(Date.now() + 60 * 60 * 1000)),
            refreshTokenExpiresAt: ExpirationDate.create(new Date(Date.now() + 2 * 60 * 60 * 1000)),
            ipAddress: "127.0.0.1",
            userAgent: "Mozilla/5.0",
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        sessionRepository.findById.mockResolvedValue(session);
        const useCase = new ValidateSessionUseCase(userApi, accountRepository, sessionRepository);
        return { useCase, userApi, accountRepository, sessionRepository, session, account };
    };

    describe("execute", () => {
        it("should validate an active session successfully", async () => {
            const sut = makeSut();
            const result = await sut.useCase.execute("session-id");
            expect(sut.sessionRepository.findById).toHaveBeenCalledWith("session-id");
            expect(sut.accountRepository.findById).toHaveBeenCalledWith("account-id");
            expect(sut.userApi.getUserById).toHaveBeenCalledWith("user-id");
            expect(result).toEqual({
                authenticationAccountId: "account-id",
                userId: "user-id",
                email: "john@company.com",
                tenantId: "tenant-id",
                isPlatformAdmin: true,
            });
        });

        it("should throw SessionNotFoundError when session does not exist", async () => {
            const sut = makeSut();
            sut.sessionRepository.findById.mockResolvedValue(null);
            await expect(sut.useCase.execute("invalid-session-id")).rejects.toThrow(SessionNotFoundError);
            expect(sut.accountRepository.findById).not.toHaveBeenCalled();
            expect(sut.userApi.getUserById).not.toHaveBeenCalled();
        });

        it("should throw SessionExpiredError when session is expired", async () => {
            const sut = makeSut();
            jest.spyOn(sut.session, "isExpired").mockReturnValue(true);
            await expect(sut.useCase.execute("session-id")).rejects.toThrow(SessionExpiredError);
            expect(sut.accountRepository.findById).not.toHaveBeenCalled();
            expect(sut.userApi.getUserById).not.toHaveBeenCalled();
        });

        it("should throw SessionRevokedError when session is revoked", async () => {
            const sut = makeSut();
            sut.session.revoke();
            await expect(sut.useCase.execute("session-id")).rejects.toThrow(SessionRevokedError);
            expect(sut.accountRepository.findById).not.toHaveBeenCalled();
            expect(sut.userApi.getUserById).not.toHaveBeenCalled();
        });

        it("should throw AuthenticationAccountNotFoundError when account does not exist", async () => {
            const sut = makeSut();
            sut.accountRepository.findById.mockResolvedValue(null);

            await expect(sut.useCase.execute("session-id")).rejects.toThrow(AuthenticationAccountNotFoundError);
            expect(sut.accountRepository.findById).toHaveBeenCalledWith("account-id");
            expect(sut.userApi.getUserById).not.toHaveBeenCalled();
        });

        it.each([
            [
                "session repository",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.sessionRepository.findById.mockRejectedValue(new Error("Database error")),
            ],
            [
                "account repository",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.accountRepository.findById.mockRejectedValue(new Error("Account lookup failed")),
            ],
            [
                "user lookup",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.userApi.getUserById.mockRejectedValue(new Error("User lookup failed")),
            ],
        ])("should propagate %s errors", async (_, configure) => {
            const sut = makeSut();
            configure(sut);
            await expect(sut.useCase.execute("session-id")).rejects.toThrow();
        });

        it("should return authentication account information", async () => {
            const sut = makeSut();
            const result = await sut.useCase.execute("session-id");
            expect(result.authenticationAccountId).toBe("account-id");
            expect(result.userId).toBe("user-id");
            expect(result.email).toBe("john@company.com");
        });

        it("should return identity user information", async () => {
            const sut = makeSut();
            const result = await sut.useCase.execute("session-id");
            expect(result.tenantId).toBe("tenant-id");
            expect(result.isPlatformAdmin).toBe(true);
        });
    });
});
