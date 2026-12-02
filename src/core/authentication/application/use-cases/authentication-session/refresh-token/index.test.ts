import { AuthenticationAccount, AuthenticationSession } from "../../../../domain/entities";
import {
    AuthenticationAccountNotFoundError,
    InvalidRefreshTokenError,
    SessionExpiredError,
    SessionRevokedError,
} from "../../../../domain/errors";
import { ExpirationDate, PasswordHash } from "../../../../domain/value-objects";
import {
    AuthenticationAccountRepositorySpy,
    AuthenticationSessionRepositorySpy,
    CsrfTokenProviderSpy,
    Sha256HasherSpy,
    TokenProviderSpy,
    UserApiSpy,
} from "../../../../test-doubles";
import { RefreshTokenUseCase } from "./index";

describe("RefreshTokenUseCase", () => {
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
        const sha256Hasher = new Sha256HasherSpy();
        sha256Hasher.hash.mockReturnValueOnce("refresh-token-hash").mockReturnValueOnce("new-refresh-token-hash");
        const tokenProvider = new TokenProviderSpy();
        tokenProvider.generateAccessToken.mockResolvedValue("access-token");
        tokenProvider.generateRefreshToken.mockReturnValue("new-refresh-token");
        const csrfTokenProvider = new CsrfTokenProviderSpy();
        csrfTokenProvider.generate.mockReturnValue("csrf-token");
        const now = new Date();
        const sessionExpiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        const refreshTokenExpiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        const newRefreshTokenExpiration = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
        tokenProvider.calculateRefreshTokenExpiration.mockReturnValue(newRefreshTokenExpiration);
        const session = AuthenticationSession.create({
            id: "session-id",
            authenticationAccountId: "account-id",
            ownerId: "user-id",
            refreshTokenHash: "refresh-token-hash",
            expiresAt: ExpirationDate.create(sessionExpiresAt),
            refreshTokenExpiresAt: ExpirationDate.create(refreshTokenExpiresAt),
            ipAddress: "127.0.0.1",
            userAgent: "Mozilla/5.0",
            createdAt: now,
            updatedAt: now,
        });
        sessionRepository.findByRefreshTokenHash.mockResolvedValue(session);
        const useCase = new RefreshTokenUseCase(
            userApi,
            csrfTokenProvider,
            accountRepository,
            sessionRepository,
            sha256Hasher,
            tokenProvider,
        );
        return {
            useCase,
            userApi,
            accountRepository,
            sessionRepository,
            sha256Hasher,
            tokenProvider,
            csrfTokenProvider,
            sessionExpiresAt,
            newRefreshTokenExpiration,
        };
    };

    afterEach(() => jest.useRealTimers());

    describe("execute", () => {
        it("should refresh the token successfully", async () => {
            const sut = makeSut();
            const result = await sut.useCase.execute("refresh-token");
            expect(sut.sha256Hasher.hash).toHaveBeenNthCalledWith(1, "refresh-token");
            expect(sut.sha256Hasher.hash).toHaveBeenNthCalledWith(2, "new-refresh-token");
            expect(sut.sessionRepository.findByRefreshTokenHash).toHaveBeenCalledWith("refresh-token-hash");
            expect(sut.accountRepository.findById).toHaveBeenCalledWith("account-id");
            expect(sut.userApi.getUserById).toHaveBeenCalledWith("user-id");
            expect(sut.tokenProvider.generateAccessToken).toHaveBeenCalledWith({
                userId: "user-id",
                email: "john@company.com",
                tenantId: "tenant-id",
                isPlatformAdmin: true,
                sessionId: "session-id",
            });
            expect(sut.csrfTokenProvider.generate).toHaveBeenCalledWith("session-id");
            expect(sut.sessionRepository.update).toHaveBeenCalled();
            expect(result).toEqual({
                accessToken: "access-token",
                refreshToken: "new-refresh-token",
                csrfToken: "csrf-token",
            });
        });

        it.each([undefined, ""])("should throw InvalidRefreshTokenError when token is %s", async (token) => {
            const sut = makeSut();
            await expect(sut.useCase.execute(token)).rejects.toThrow(InvalidRefreshTokenError);
            expect(sut.sha256Hasher.hash).not.toHaveBeenCalled();
        });

        it("should throw InvalidRefreshTokenError when session does not exist", async () => {
            const sut = makeSut();
            sut.sessionRepository.findByRefreshTokenHash.mockResolvedValue(null);
            await expect(sut.useCase.execute("refresh-token")).rejects.toThrow(InvalidRefreshTokenError);
            expect(sut.accountRepository.findById).not.toHaveBeenCalled();
        });

        it("should throw SessionExpiredError when session is expired", async () => {
            jest.useFakeTimers();
            const now = new Date("2026-08-28T12:00:00.000Z");
            jest.setSystemTime(now);
            const sut = makeSut();
            const session = AuthenticationSession.create({
                id: "session-id",
                authenticationAccountId: "account-id",
                ownerId: "user-id",
                refreshTokenHash: "refresh-token-hash",
                expiresAt: ExpirationDate.create(new Date(now.getTime() + 60 * 60 * 1000)),
                refreshTokenExpiresAt: ExpirationDate.create(new Date(now.getTime() + 2 * 60 * 60 * 1000)),
                ipAddress: null,
                userAgent: null,
                createdAt: now,
                updatedAt: now,
            });
            sut.sessionRepository.findByRefreshTokenHash.mockResolvedValue(session);
            jest.setSystemTime(new Date(now.getTime() + 90 * 60 * 1000));
            await expect(sut.useCase.execute("refresh-token")).rejects.toThrow(SessionExpiredError);
            expect(sut.accountRepository.findById).not.toHaveBeenCalled();
        });

        it("should throw InvalidRefreshTokenError when refresh token is expired", async () => {
            jest.useFakeTimers();
            const now = new Date("2026-08-28T12:00:00.000Z");
            jest.setSystemTime(now);
            const sut = makeSut();
            const session = AuthenticationSession.create({
                id: "session-id",
                authenticationAccountId: "account-id",
                ownerId: "user-id",
                refreshTokenHash: "refresh-token-hash",
                expiresAt: ExpirationDate.create(new Date(now.getTime() + 2 * 60 * 60 * 1000)),
                refreshTokenExpiresAt: ExpirationDate.create(new Date(now.getTime() + 30 * 60 * 1000)),
                ipAddress: null,
                userAgent: null,
                createdAt: now,
                updatedAt: now,
            });
            sut.sessionRepository.findByRefreshTokenHash.mockResolvedValue(session);
            jest.setSystemTime(new Date(now.getTime() + 60 * 60 * 1000));
            await expect(sut.useCase.execute("refresh-token")).rejects.toThrow(InvalidRefreshTokenError);
            expect(sut.accountRepository.findById).not.toHaveBeenCalled();
        });

        it("should throw SessionRevokedError when session is revoked", async () => {
            const sut = makeSut();
            const session = AuthenticationSession.create({
                id: "session-id",
                authenticationAccountId: "account-id",
                ownerId: "user-id",
                refreshTokenHash: "refresh-token-hash",
                expiresAt: ExpirationDate.create(new Date("2099-01-01")),
                refreshTokenExpiresAt: ExpirationDate.create(new Date("2099-01-01")),
                ipAddress: null,
                userAgent: null,
                createdAt: new Date(),
                updatedAt: new Date(),
            });
            session.revoke();
            sut.sessionRepository.findByRefreshTokenHash.mockResolvedValue(session);
            await expect(sut.useCase.execute("refresh-token")).rejects.toThrow(SessionRevokedError);
            expect(sut.accountRepository.findById).not.toHaveBeenCalled();
        });

        it("should throw AuthenticationAccountNotFoundError when account does not exist", async () => {
            const sut = makeSut();
            sut.accountRepository.findById.mockResolvedValue(null);
            await expect(sut.useCase.execute("refresh-token")).rejects.toThrow(AuthenticationAccountNotFoundError);
            expect(sut.userApi.getUserById).not.toHaveBeenCalled();
            expect(sut.sessionRepository.update).not.toHaveBeenCalled();
        });

        it.each([
            [
                "session lookup",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.sessionRepository.findByRefreshTokenHash.mockRejectedValue(new Error("Database error")),
            ],
            [
                "account lookup",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.accountRepository.findById.mockRejectedValue(new Error("Database error")),
            ],
            [
                "user lookup",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.userApi.getUserById.mockRejectedValue(new Error("Database error")),
            ],
            [
                "access token generation",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.tokenProvider.generateAccessToken.mockRejectedValue(new Error("Database error")),
            ],
        ])("should propagate %s errors", async (_, configure) => {
            const sut = makeSut();
            configure(sut);
            await expect(sut.useCase.execute("refresh-token")).rejects.toThrow("Database error");
        });

        it.each([
            [
                "refresh token generation",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.tokenProvider.generateRefreshToken.mockImplementation(() => {
                        throw new Error("Generation failed");
                    }),
            ],
            [
                "refresh token hashing",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.sha256Hasher.hash
                        .mockReset()
                        .mockReturnValueOnce("refresh-token-hash")
                        .mockImplementationOnce(() => {
                            throw new Error("Hashing failed");
                        }),
            ],
            [
                "expiration calculation",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.tokenProvider.calculateRefreshTokenExpiration.mockImplementation(() => {
                        throw new Error("Expiration failed");
                    }),
            ],
            [
                "CSRF generation",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.csrfTokenProvider.generate.mockImplementation(() => {
                        throw new Error("CSRF failed");
                    }),
            ],
        ])("should propagate %s errors", async (_, configure) => {
            const sut = makeSut();
            configure(sut);
            await expect(sut.useCase.execute("refresh-token")).rejects.toThrow();
            expect(sut.sessionRepository.update).not.toHaveBeenCalled();
        });

        it("should propagate session update errors", async () => {
            const sut = makeSut();
            sut.sessionRepository.update.mockRejectedValue(new Error("Update failed"));
            await expect(sut.useCase.execute("refresh-token")).rejects.toThrow("Update failed");
        });

        it("should renew the session with the new refresh token hash and expiration", async () => {
            const sut = makeSut();
            await sut.useCase.execute("refresh-token");
            const [session] = sut.sessionRepository.update.mock.calls[0] ?? [];
            expect(session?.id).toBe("session-id");
            expect(session?.refreshTokenHash).toBe("new-refresh-token-hash");
            expect(session?.expiresAt.value).toEqual(sut.sessionExpiresAt);
            expect(session?.refreshTokenExpiresAt.value).toEqual(sut.newRefreshTokenExpiration);
        });
    });
});
