import { Plan } from "../../../../domain/entities";
import { TenantSubscription } from "../../../../domain/entities";
import { PlanNotFoundError, TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import { PlanRepositorySpy, TenantSubscriptionRepositorySpy } from "../../../../test-doubles";
import { GetTenantPlanOhsUseCase } from "./index";

const makeTenantSubscription = (): TenantSubscription => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return TenantSubscription.create({
        id: "subscription-id",
        tenantId: "tenant-id",
        planId: "plan-id",
        createdAt,
        updatedAt: createdAt,
    });
};
const makePlan = (id = "plan-id"): Plan => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return Plan.create({
        id,
        code: "enterprise",
        name: "Professional",
        storageBytes: 10737418240,
        maxUsers: 20,
        emailsPerMonth: 10000,
        createdAt,
        updatedAt: createdAt,
    });
};

describe("GetTenantPlanOhsUseCase", () => {
    const makeSut = () => {
        const planRepository = new PlanRepositorySpy();
        const tenantSubscriptionRepository = new TenantSubscriptionRepositorySpy();
        const useCase = new GetTenantPlanOhsUseCase(planRepository, tenantSubscriptionRepository);
        return { useCase, planRepository, tenantSubscriptionRepository };
    };

    it("should return the tenant plan successfully", async () => {
        const { useCase, planRepository, tenantSubscriptionRepository } = makeSut();
        const tenantId = "tenant-id";
        const subscription = makeTenantSubscription();
        const plan = makePlan();
        tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(subscription);
        planRepository.get.mockResolvedValue(plan);
        const result = await useCase.execute(tenantId);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledWith(tenantId);
        expect(planRepository.get).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledWith(subscription.planId);
        expect(result).toEqual({
            id: plan.id,
            code: plan.code,
            name: plan.name,
            storageBytes: plan.storageBytes,
            maxUsers: plan.maxUsers,
            emailsPerMonth: plan.emailsPerMonth,
            isDefault: plan.isDefault,
            createdAt: plan.createdAt,
            updatedAt: plan.updatedAt,
        });
    });

    it("should throw TenantSubscriptionNotFoundError when no active subscription is found", async () => {
        const { useCase, planRepository, tenantSubscriptionRepository } = makeSut();
        const tenantId = "tenant-id";
        tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(null);
        await expect(useCase.execute(tenantId)).rejects.toThrow(TenantSubscriptionNotFoundError);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledWith(tenantId);
        expect(planRepository.get).not.toHaveBeenCalled();
    });

    it("should throw PlanNotFoundError when the subscription plan does not exist", async () => {
        const { useCase, planRepository, tenantSubscriptionRepository } = makeSut();
        const tenantId = "tenant-id";
        const subscription = makeTenantSubscription();
        tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(subscription);
        planRepository.get.mockResolvedValue(null);
        await expect(useCase.execute(tenantId)).rejects.toThrow(PlanNotFoundError);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledWith(subscription.planId);
    });

    it("should return the plan associated with the tenant subscription", async () => {
        const { useCase, planRepository, tenantSubscriptionRepository } = makeSut();
        const tenantId = "another-tenant-id";
        const createdAt = new Date("2025-01-01T00:00:00.000Z");
        const subscription = TenantSubscription.create({
            id: "subscription-2",
            tenantId,
            planId: "another-plan-id",
            createdAt,
            updatedAt: createdAt,
        });
        const plan = makePlan("another-plan-id");
        tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(subscription);
        planRepository.get.mockResolvedValue(plan);
        const result = await useCase.execute(tenantId);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledWith(tenantId);
        expect(planRepository.get).toHaveBeenCalledWith("another-plan-id");
        expect(result).toEqual({
            id: plan.id,
            code: plan.code,
            name: plan.name,
            storageBytes: plan.storageBytes,
            maxUsers: plan.maxUsers,
            emailsPerMonth: plan.emailsPerMonth,
            isDefault: plan.isDefault,
            createdAt: plan.createdAt,
            updatedAt: plan.updatedAt,
        });
    });

    it("should propagate repository errors when finding an active subscription", async () => {
        const { useCase, planRepository, tenantSubscriptionRepository } = makeSut();
        const error = new Error("Database error");
        tenantSubscriptionRepository.findActiveByTenantId.mockRejectedValue(error);
        await expect(useCase.execute("tenant-id")).rejects.toThrow("Database error");
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
        expect(planRepository.get).not.toHaveBeenCalled();
    });

    it("should propagate repository errors when finding a plan", async () => {
        const { useCase, planRepository, tenantSubscriptionRepository } = makeSut();
        const subscription = makeTenantSubscription();
        const error = new Error("Database error");
        tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(subscription);
        planRepository.get.mockRejectedValue(error);
        await expect(useCase.execute("tenant-id")).rejects.toThrow("Database error");
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledWith(subscription.planId);
    });
});
