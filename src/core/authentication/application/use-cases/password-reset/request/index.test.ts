import { env } from "@/config/index";
import { type GetUserRequestDto } from "@/core/identity/api";
import { LOCALES, NOTIFICATION_CHANNEL, NOTIFICATION_CODES } from "@/core/notifications/api";
import { type TenantResultDto } from "@/core/tenant/api";

import { AuthenticationAccount } from "../../../../domain/entities";
import { PasswordHash } from "../../../../domain/value-objects";
import {
    AuthenticationAccountRepositorySpy,
    NotificationApiSpy,
    PasswordResetRepositorySpy,
    TenantApiSpy,
    TransactionManagerSpy,
    UserApiSpy,
} from "../../../../test-doubles";
import { RequestPasswordResetUseCase } from "./index";

describe("RequestPasswordResetUseCase", () => {
    const makeSut = () => {
        const account = AuthenticationAccount.create({
            id: "account-id",
            userId: "user-id",
            email: "john@company.com",
            provider: "email-password",
            createdAt: new Date("2025-01-01T00:00:00.000Z"),
            passwordHash: PasswordHash.create("hashed-password"),
            updatedAt: new Date("2025-01-01T00:00:00.000Z"),
        });
        const user: GetUserRequestDto = {
            id: "user-id",
            tenantId: "tenant-id",
            email: "john@company.com",
            firstName: "John",
            lastName: "Doe",
            status: "ACTIVE",
            createdAt: new Date("2025-01-01T00:00:00.000Z"),
            updatedAt: new Date("2025-01-01T00:00:00.000Z"),
            suspendedAt: null,
            isPlatformAdmin: false,
        };
        const tenant = { id: "tenant-id", name: "Company" } as TenantResultDto;
        const planApi = { get: jest.fn().mockResolvedValue({ emailsPerMonth: 100 }) };
        const userApi = new UserApiSpy();
        userApi.getUserById.mockResolvedValue(user);
        const tenantApi = new TenantApiSpy();
        tenantApi.getById.mockResolvedValue(tenant);
        const notificationApi = new NotificationApiSpy();
        notificationApi.countEmails.mockResolvedValue(10);
        notificationApi.send.mockResolvedValue("notification-id");
        const transactionManager = new TransactionManagerSpy();
        const accountRepository = new AuthenticationAccountRepositorySpy();
        accountRepository.findByEmail.mockResolvedValue(account);
        const passwordResetRepository = new PasswordResetRepositorySpy();
        const useCase = new RequestPasswordResetUseCase(
            planApi as never,
            userApi,
            notificationApi,
            tenantApi,
            transactionManager,
            accountRepository,
            passwordResetRepository,
        );
        return {
            useCase,
            account,
            user,
            tenant,
            planApi,
            userApi,
            tenantApi,
            notificationApi,
            transactionManager,
            accountRepository,
            passwordResetRepository,
        };
    };

    describe("execute", () => {
        it("should request password reset successfully", async () => {
            const sut = makeSut();
            await sut.useCase.execute("john@company.com");
            expect(sut.accountRepository.findByEmail).toHaveBeenCalledWith("john@company.com");
            expect(sut.passwordResetRepository.invalidatePendingByAccount).toHaveBeenCalledWith(
                "account-id",
                expect.anything(),
            );
            expect(sut.passwordResetRepository.create).toHaveBeenCalledTimes(1);
            expect(sut.transactionManager.executeCalls).toBe(1);
            expect(sut.userApi.getUserById).toHaveBeenCalledWith("user-id");
            expect(sut.planApi.get).toHaveBeenCalledWith("tenant-id");
            expect(sut.tenantApi.getById).toHaveBeenCalledWith("tenant-id");
            expect(sut.notificationApi.send).toHaveBeenCalledTimes(1);
        });

        it("should not create a password reset when account does not exist", async () => {
            const sut = makeSut();
            sut.accountRepository.findByEmail.mockResolvedValue(null);
            await expect(sut.useCase.execute("unknown@company.com")).resolves.toBeUndefined();
            expect(sut.userApi.getUserById).not.toHaveBeenCalled();
            expect(sut.passwordResetRepository.create).not.toHaveBeenCalled();
            expect(sut.notificationApi.send).not.toHaveBeenCalled();
        });

        it("should create a password reset with the expected values", async () => {
            const sut = makeSut();
            const before = Date.now();
            await sut.useCase.execute("john@company.com");
            const [passwordReset] = sut.passwordResetRepository.create.mock.calls[0] ?? [];
            expect(passwordReset).toMatchObject({
                authenticationAccountId: "account-id",
            });
            expect(passwordReset?.id).toEqual(expect.any(String));
            expect(passwordReset?.tokenHash.value).toEqual(expect.any(String));
            expect(passwordReset?.expiresAt.value.getTime()).toBeGreaterThanOrEqual(before + 86_400_000);
            expect(passwordReset?.expiresAt.value.getTime()).toBeLessThanOrEqual(Date.now() + 86_400_000);
            expect(passwordReset?.createdAt).toBeInstanceOf(Date);
            expect(passwordReset?.updatedAt).toBeInstanceOf(Date);
        });

        it("should send the password reset notification with the expected payload", async () => {
            const sut = makeSut();
            await sut.useCase.execute("john@company.com");
            const [notification] = sut.notificationApi.send.mock.calls[0] ?? [];
            expect(notification).toMatchObject({
                tenantId: "tenant-id",
                recipientId: "user-id",
                recipientEmail: "john@company.com",
                code: NOTIFICATION_CODES.RESET_PASSWORD,
                channels: [NOTIFICATION_CHANNEL.EMAIL],
                locale: LOCALES.ES_CO,
                payload: { name: "John", email: "john@company.com", tenantName: "Company" },
            });
            expect(notification?.payload.resetUrl).toContain(`${env.FRONTEND_URL}/auth/reset-password?token=`);
        });

        it("should send a token that corresponds to the persisted hash", async () => {
            const sut = makeSut();
            await sut.useCase.execute("john@company.com");
            const [passwordReset] = sut.passwordResetRepository.create.mock.calls[0] ?? [];
            const [notification] = sut.notificationApi.send.mock.calls[0] ?? [];
            const token = new URL(notification!.payload.resetUrl as string).searchParams.get("token");
            expect(token).toBeDefined();
            expect(passwordReset?.tokenHash.verify(token!)).toBe(true);
        });

        it("should generate different tokens for different requests", async () => {
            const sut = makeSut();
            await sut.useCase.execute("john@company.com");
            await sut.useCase.execute("john@company.com");
            const firstReset = sut.passwordResetRepository.create.mock.calls[0]?.[0];
            const secondReset = sut.passwordResetRepository.create.mock.calls[1]?.[0];
            expect(firstReset?.tokenHash.value).not.toBe(secondReset?.tokenHash.value);
        });

        it("should not send notification when monthly email limit is reached", async () => {
            const sut = makeSut();
            sut.planApi.get.mockResolvedValue({ emailsPerMonth: 10 });
            sut.notificationApi.countEmails.mockResolvedValue(10);
            await sut.useCase.execute("john@company.com");
            expect(sut.passwordResetRepository.create).toHaveBeenCalledTimes(1);
            expect(sut.tenantApi.getById).not.toHaveBeenCalled();
            expect(sut.notificationApi.send).not.toHaveBeenCalled();
        });

        it("should not count emails when monthly limit is unlimited", async () => {
            const sut = makeSut();
            sut.planApi.get.mockResolvedValue({ emailsPerMonth: null });
            await sut.useCase.execute("john@company.com");
            expect(sut.notificationApi.countEmails).not.toHaveBeenCalled();
            expect(sut.notificationApi.send).toHaveBeenCalledTimes(1);
        });

        it("should not continue when transaction fails", async () => {
            const sut = makeSut();
            sut.transactionManager.shouldFail = true;
            await expect(sut.useCase.execute("john@company.com")).rejects.toThrow("Transaction failed");
            expect(sut.userApi.getUserById).not.toHaveBeenCalled();
            expect(sut.notificationApi.send).not.toHaveBeenCalled();
        });

        it.each([
            [
                "account repository",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.accountRepository.findByEmail.mockRejectedValue(new Error("Database error")),
                "Database error",
            ],
            [
                "password reset creation",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.passwordResetRepository.create.mockRejectedValue(new Error("Creation failed")),
                "Creation failed",
            ],
            [
                "user API",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.userApi.getUserById.mockRejectedValue(new Error("User lookup failed")),
                "User lookup failed",
            ],
            [
                "plan API",
                (sut: ReturnType<typeof makeSut>) => sut.planApi.get.mockRejectedValue(new Error("Plan lookup failed")),
                "Plan lookup failed",
            ],
            [
                "email count",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.notificationApi.countEmails.mockRejectedValue(new Error("Email count failed")),
                "Email count failed",
            ],
            [
                "tenant API",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.tenantApi.getById.mockRejectedValue(new Error("Tenant lookup failed")),
                "Tenant lookup failed",
            ],
            [
                "notification API",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.notificationApi.send.mockRejectedValue(new Error("Notification failed")),
                "Notification failed",
            ],
        ])("should propagate %s errors", async (_source, setup, error) => {
            const sut = makeSut();
            setup(sut);
            await expect(sut.useCase.execute("john@company.com")).rejects.toThrow(error);
        });
    });
});
