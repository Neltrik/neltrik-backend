import { env } from "@/config/index";
import { LOCALES, NOTIFICATION_CHANNEL, NOTIFICATION_CODES } from "@/core/notifications/api";
import { EmailLimitExceededError } from "@/shared/errors";
import type { IdGenerator } from "@/shared/id-generator";

import { AuthenticationAccount } from "../../../../domain/entities";
import { AuthenticationAccountNotFoundError, EmailAlreadyVerifiedError } from "../../../../domain/errors";
import { ExpirationDate, PasswordHash } from "../../../../domain/value-objects";
import {
    AuthenticationAccountRepositorySpy,
    EmailVerificationRepositorySpy,
    NotificationApiSpy,
    TenantApiSpy,
    TransactionManagerSpy,
    UserApiSpy,
} from "../../../../test-doubles";
import { RequestEmailVerificationUseCase } from "./index";
import type { RequestEmailVerificationInput } from "./input";

describe("RequestEmailVerificationUseCase", () => {
    const makeSut = () => {
        const account = AuthenticationAccount.create({
            id: "account-id",
            userId: "user-id",
            email: "john@company.com",
            provider: "email-password",
            createdAt: new Date(),
            passwordHash: PasswordHash.create("hashed-password"),
            updatedAt: new Date(),
        });
        const planApi = { get: jest.fn().mockResolvedValue({ emailsPerMonth: 100 }) };
        const idGenerator = { generate: jest.fn().mockReturnValue("email-verification-id") } satisfies IdGenerator;
        const transactionManager = new TransactionManagerSpy();
        const accountRepository = new AuthenticationAccountRepositorySpy();
        accountRepository.findByUserId.mockResolvedValue(account);
        const emailVerificationRepository = new EmailVerificationRepositorySpy();
        const userApi = new UserApiSpy();
        userApi.getUserById.mockResolvedValue({ id: "user-id", firstName: "John", tenantId: "tenant-id" } as Awaited<
            ReturnType<UserApiSpy["getUserById"]>
        >);
        const tenantApi = new TenantApiSpy();
        tenantApi.getById.mockResolvedValue({ id: "tenant-id", name: "Company" } as Awaited<
            ReturnType<TenantApiSpy["getById"]>
        >);
        const notificationApi = new NotificationApiSpy();
        notificationApi.countEmails.mockResolvedValue(10);
        notificationApi.send.mockResolvedValue("notification-id");
        const useCase = new RequestEmailVerificationUseCase(
            planApi as never,
            userApi,
            notificationApi,
            tenantApi,
            idGenerator,
            transactionManager,
            accountRepository,
            emailVerificationRepository,
        );
        return {
            useCase,
            planApi,
            idGenerator,
            transactionManager,
            accountRepository,
            emailVerificationRepository,
            userApi,
            tenantApi,
            notificationApi,
        };
    };

    const input: RequestEmailVerificationInput = { userId: "user-id", tenantId: "tenant-id" };

    describe("execute", () => {
        it("should request email verification successfully", async () => {
            const sut = makeSut();
            await sut.useCase.execute(input);
            expect(sut.accountRepository.findByUserId).toHaveBeenCalledWith("user-id");
            expect(sut.planApi.get).toHaveBeenCalledWith("tenant-id");
            expect(sut.notificationApi.countEmails).toHaveBeenCalledTimes(1);
            expect(sut.transactionManager.executeCalls).toBe(1);
            expect(sut.emailVerificationRepository.invalidatePendingByAccount).toHaveBeenCalledTimes(1);
            expect(sut.emailVerificationRepository.create).toHaveBeenCalledTimes(1);
            expect(sut.idGenerator.generate).toHaveBeenCalledTimes(1);
            expect(sut.userApi.getUserById).toHaveBeenCalledWith("user-id");
            expect(sut.tenantApi.getById).toHaveBeenCalledWith("tenant-id");
            expect(sut.notificationApi.send).toHaveBeenCalledTimes(1);
        });

        it("should throw AuthenticationAccountNotFoundError when account does not exist", async () => {
            const sut = makeSut();
            sut.accountRepository.findByUserId.mockResolvedValue(null);
            await expect(sut.useCase.execute(input)).rejects.toThrow(AuthenticationAccountNotFoundError);
            expect(sut.planApi.get).not.toHaveBeenCalled();
            expect(sut.transactionManager.executeCalls).toBe(0);
        });

        it("should throw EmailAlreadyVerifiedError when email is already verified", async () => {
            const sut = makeSut();
            sut.accountRepository.findByUserId.mockResolvedValue(
                AuthenticationAccount.restore({
                    id: "account-id",
                    userId: "user-id",
                    email: "john@company.com",
                    provider: "email-password",
                    createdAt: new Date(),
                    passwordHash: PasswordHash.create("hashed-password"),
                    emailVerified: true,
                    updatedAt: new Date(),
                }),
            );
            await expect(sut.useCase.execute(input)).rejects.toThrow(EmailAlreadyVerifiedError);
            expect(sut.planApi.get).not.toHaveBeenCalled();
            expect(sut.transactionManager.executeCalls).toBe(0);
        });

        it("should throw EmailLimitExceededError when monthly limit is reached", async () => {
            const sut = makeSut();
            sut.planApi.get.mockResolvedValue({ emailsPerMonth: 10 });
            sut.notificationApi.countEmails.mockResolvedValue(10);
            await expect(sut.useCase.execute(input)).rejects.toThrow(EmailLimitExceededError);
            expect(sut.transactionManager.executeCalls).toBe(0);
            expect(sut.notificationApi.send).not.toHaveBeenCalled();
        });

        it("should not count emails when monthly limit is unlimited", async () => {
            const sut = makeSut();
            sut.planApi.get.mockResolvedValue({ emailsPerMonth: null });
            await sut.useCase.execute(input);
            expect(sut.notificationApi.countEmails).not.toHaveBeenCalled();
            expect(sut.notificationApi.send).toHaveBeenCalledTimes(1);
        });

        it("should invalidate pending verifications before creating a new one", async () => {
            const sut = makeSut();
            await sut.useCase.execute(input);
            const invalidateContext = sut.emailVerificationRepository.invalidatePendingByAccount.mock.calls[0]?.[1];
            const createContext = sut.emailVerificationRepository.create.mock.calls[0]?.[1];
            expect(invalidateContext).toBe(createContext);
            expect(sut.emailVerificationRepository.invalidatePendingByAccount).toHaveBeenCalledWith(
                "account-id",
                expect.anything(),
            );
        });

        it("should create a verification with the expected values", async () => {
            const sut = makeSut();
            const before = Date.now();
            await sut.useCase.execute(input);
            const [verification] = sut.emailVerificationRepository.create.mock.calls[0] ?? [];
            expect(verification).toMatchObject({
                id: "email-verification-id",
                authenticationAccountId: "account-id",
                email: "john@company.com",
            });
            expect(verification?.tokenHash).toBeDefined();
            expect(verification?.expiresAt).toBeInstanceOf(ExpirationDate);
            expect(verification?.verifiedAt).toBeNull();
            expect(verification?.createdAt).toEqual(verification?.updatedAt);
            const expiration = verification?.expiresAt.value.getTime() ?? 0;
            expect(expiration).toBeGreaterThanOrEqual(before + 86_400_000);
            expect(expiration).toBeLessThanOrEqual(Date.now() + 86_400_000);
        });

        it("should send the verification notification with the expected payload", async () => {
            const sut = makeSut();
            await sut.useCase.execute(input);
            const [notification] = sut.notificationApi.send.mock.calls[0] ?? [];
            expect(notification).toMatchObject({
                tenantId: "tenant-id",
                recipientId: "user-id",
                recipientEmail: "john@company.com",
                code: NOTIFICATION_CODES.EMAIL_VERIFICATION,
                channels: [NOTIFICATION_CHANNEL.EMAIL],
                locale: LOCALES.ES_CO,
                payload: { name: "John", email: "john@company.com", tenantName: "Company" },
            });
            expect(notification?.payload.verificationUrl).toContain(`${env.FRONTEND_URL}/auth/verify-email?token=`);
        });

        it("should not continue when the transaction fails", async () => {
            const sut = makeSut();
            sut.transactionManager.shouldFail = true;
            await expect(sut.useCase.execute(input)).rejects.toThrow("Transaction failed");
            expect(sut.userApi.getUserById).not.toHaveBeenCalled();
            expect(sut.notificationApi.send).not.toHaveBeenCalled();
        });

        it.each([
            [
                "plan API",
                "Plan lookup failed",
                (sut: ReturnType<typeof makeSut>) => sut.planApi.get.mockRejectedValue(new Error("Plan lookup failed")),
            ],
            [
                "email count",
                "Email count failed",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.notificationApi.countEmails.mockRejectedValue(new Error("Email count failed")),
            ],
            [
                "verification invalidation",
                "Invalidation failed",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.emailVerificationRepository.invalidatePendingByAccount.mockRejectedValue(
                        new Error("Invalidation failed"),
                    ),
            ],
            [
                "verification creation",
                "Creation failed",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.emailVerificationRepository.create.mockRejectedValue(new Error("Creation failed")),
            ],
            [
                "user API",
                "User lookup failed",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.userApi.getUserById.mockRejectedValue(new Error("User lookup failed")),
            ],
            [
                "tenant API",
                "Tenant lookup failed",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.tenantApi.getById.mockRejectedValue(new Error("Tenant lookup failed")),
            ],
            [
                "notification API",
                "Notification sending failed",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.notificationApi.send.mockRejectedValue(new Error("Notification sending failed")),
            ],
        ])("should propagate %s errors", async (_source, error, setup) => {
            const sut = makeSut();
            setup(sut);
            await expect(sut.useCase.execute(input)).rejects.toThrow(error);
        });
    });
});
