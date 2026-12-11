import { UserLimitExceededError } from "@/shared/errors";
import type { IdGenerator } from "@/shared/id-generator";

import { EmailMismatchError } from "../../../../domain/errors";
import {
    AuthenticationAccountRepositorySpy,
    InvitationApiSpy,
    MembershipApiSpy,
    PlanApiSpy,
    ProviderAuthenticationStrategyFactorySpy,
    UserApiSpy,
} from "../../../../test-doubles";
import { RegisterUseCase } from "./index";
import type { RegisterInput } from "./input";

const makeInput = (): RegisterInput => ({
    invitationToken: "invitation-token",
    provider: "email-password",
    firstName: "John",
    lastName: "Doe",
    email: "john@company.com",
    credentials: { email: "john@company.com", password: "Password123" },
});

describe("RegisterUseCase", () => {
    const makeSut = () => {
        const planApi = new PlanApiSpy();
        planApi.get.mockResolvedValue({ maxUsers: 10 } as Awaited<ReturnType<PlanApiSpy["get"]>>);
        const membershipApi = new MembershipApiSpy();
        membershipApi.create.mockResolvedValue(undefined);
        membershipApi.delete.mockResolvedValue(undefined);
        const userApi = new UserApiSpy();
        userApi.create.mockResolvedValue({ id: "user-id" });
        userApi.delete.mockResolvedValue({ id: "user-id" });
        userApi.list.mockResolvedValue([]);
        const invitationApi = new InvitationApiSpy();
        invitationApi.validate.mockResolvedValue({
            invitationId: "invitation-id",
            tenantId: "tenant-id",
            roleId: "role-id",
            recipient: "john@company.com",
            companyId: "company-id",
        });
        invitationApi.consume.mockResolvedValue({ invitationId: "invitation-id" });
        const generateMock = jest.fn().mockReturnValue("account-id");
        const idGenerator = { generate: generateMock } satisfies IdGenerator;
        const accountRepository = new AuthenticationAccountRepositorySpy();
        accountRepository.create.mockResolvedValue(undefined);
        accountRepository.delete.mockResolvedValue(undefined);
        const strategyFactory = new ProviderAuthenticationStrategyFactorySpy();
        strategyFactory.strategy.register.mockResolvedValue({ passwordHash: "hashed-password" });
        const useCase = new RegisterUseCase(
            planApi,
            membershipApi,
            userApi,
            invitationApi,
            idGenerator,
            accountRepository,
            strategyFactory,
        );
        return { useCase, planApi, membershipApi, userApi, invitationApi, accountRepository, strategyFactory };
    };

    it("should register successfully", async () => {
        const { useCase, planApi, membershipApi, userApi, invitationApi, accountRepository, strategyFactory } =
            makeSut();
        await expect(useCase.execute(makeInput())).resolves.toEqual({ accountId: "account-id" });
        expect(planApi.get).toHaveBeenCalledWith("tenant-id");
        expect(userApi.create).toHaveBeenCalledWith({
            tenantId: "tenant-id",
            email: "john@company.com",
            firstName: "John",
            lastName: "Doe",
        });
        expect(membershipApi.create).toHaveBeenCalledWith({
            companyId: "company-id",
            roleId: "role-id",
            tenantId: "tenant-id",
            userId: "user-id",
        });
        expect(strategyFactory.strategy.register).toHaveBeenCalledTimes(1);
        expect(accountRepository.create).toHaveBeenCalledTimes(1);
        expect(invitationApi.consume).toHaveBeenCalledWith("invitation-token");
    });

    it("should throw EmailMismatchError when invitation email does not match", async () => {
        const { useCase, invitationApi, planApi, userApi } = makeSut();
        invitationApi.validate.mockResolvedValue({
            invitationId: "invitation-id",
            tenantId: "tenant-id",
            roleId: "role-id",
            recipient: "another@company.com",
            companyId: "company-id",
        });
        await expect(useCase.execute(makeInput())).rejects.toThrow(EmailMismatchError);
        expect(planApi.get).not.toHaveBeenCalled();
        expect(userApi.create).not.toHaveBeenCalled();
    });

    it("should throw UserLimitExceededError when user limit is reached", async () => {
        const { useCase, planApi, userApi, membershipApi } = makeSut();
        planApi.get.mockResolvedValue({ maxUsers: 2 } as Awaited<ReturnType<PlanApiSpy["get"]>>);
        userApi.list.mockResolvedValue([{ id: "1" }, { id: "2" }] as Awaited<ReturnType<UserApiSpy["list"]>>);
        await expect(useCase.execute(makeInput())).rejects.toThrow(UserLimitExceededError);
        expect(userApi.create).not.toHaveBeenCalled();
        expect(membershipApi.create).not.toHaveBeenCalled();
    });

    it("should skip user limit validation when plan has unlimited users", async () => {
        const { useCase, planApi, userApi } = makeSut();
        planApi.get.mockResolvedValue({ maxUsers: null } as Awaited<ReturnType<PlanApiSpy["get"]>>);
        await expect(useCase.execute(makeInput())).resolves.toEqual({ accountId: "account-id" });
        expect(userApi.list).not.toHaveBeenCalled();
    });

    it("should propagate invitation and plan errors", async () => {
        const { useCase, invitationApi, planApi } = makeSut();
        invitationApi.validate.mockRejectedValue(new Error("Invitation not found"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Invitation not found");
        invitationApi.validate.mockResolvedValue({
            invitationId: "invitation-id",
            tenantId: "tenant-id",
            roleId: "role-id",
            recipient: "john@company.com",
            companyId: "company-id",
        });
        planApi.get.mockRejectedValue(new Error("Plan not found"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Plan not found");
    });

    it("should compensate user when membership creation fails", async () => {
        const { useCase, userApi, membershipApi } = makeSut();
        membershipApi.create.mockRejectedValue(new Error("Membership failed"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Membership failed");
        expect(userApi.delete).toHaveBeenCalledWith("user-id");
    });

    it("should compensate user and membership when account creation fails", async () => {
        const { useCase, userApi, membershipApi, accountRepository } = makeSut();
        accountRepository.create.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Database error");
        expect(membershipApi.delete).toHaveBeenCalledWith({ userId: "user-id", companyId: "company-id" });
        expect(userApi.delete).toHaveBeenCalledWith("user-id");
    });

    it("should compensate all previous steps when invitation consumption fails", async () => {
        const { useCase, userApi, membershipApi, invitationApi, accountRepository } = makeSut();
        invitationApi.consume.mockRejectedValue(new Error("Consumption failed"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Consumption failed");
        expect(accountRepository.delete).toHaveBeenCalledWith("account-id");
        expect(membershipApi.delete).toHaveBeenCalledWith({ userId: "user-id", companyId: "company-id" });
        expect(userApi.delete).toHaveBeenCalledWith("user-id");
    });

    it("should register without password hash", async () => {
        const { useCase, strategyFactory, accountRepository } = makeSut();
        strategyFactory.strategy.register.mockResolvedValue({ passwordHash: null });
        await expect(useCase.execute(makeInput())).resolves.toEqual({ accountId: "account-id" });
        expect(accountRepository.create).toHaveBeenCalledTimes(1);
    });
});
