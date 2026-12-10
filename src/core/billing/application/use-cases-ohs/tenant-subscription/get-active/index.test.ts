import { TenantSubscription } from "../../../../domain/entities";
import { TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import { TenantSubscriptionRepositorySpy } from "../../../../test-doubles";
import { GetActiveTenantSubscriptionOhsUseCase } from "./index";

const makeTenantSubscription = (id = "subscription-id"): TenantSubscription => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return TenantSubscription.create({ id, tenantId: "tenant-id", planId: "plan-id", createdAt, updatedAt: createdAt });
};

describe("GetActiveTenantSubscriptionOhsUseCase", () => {
    const makeSut = () => {
        const tenantSubscriptionRepository = new TenantSubscriptionRepositorySpy();
        const useCase = new GetActiveTenantSubscriptionOhsUseCase(tenantSubscriptionRepository);
        return { useCase, tenantSubscriptionRepository };
    };

    it("should return the active tenant subscription successfully", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const tenantId = "tenant-id";
        const subscription = makeTenantSubscription();
        tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(subscription);
        const result = await useCase.execute(tenantId);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledWith(tenantId);
        expect(result).toEqual({
            id: subscription.id,
            tenantId: subscription.tenantId,
            planId: subscription.planId,
            status: subscription.status,
            activatedAt: subscription.activatedAt,
            createdAt: subscription.createdAt,
            updatedAt: subscription.updatedAt,
        });
    });

    it("should throw TenantSubscriptionNotFoundError when no active subscription is found", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const tenantId = "tenant-id";
        tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(null);
        await expect(useCase.execute(tenantId)).rejects.toThrow(TenantSubscriptionNotFoundError);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledWith(tenantId);
    });

    it("should return the subscription belonging to the provided tenant ID", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const tenantId = "another-tenant-id";
        const createdAt = new Date("2025-01-01T00:00:00.000Z");
        const subscription = TenantSubscription.create({
            id: "subscription-2",
            tenantId,
            planId: "plan-id",
            createdAt,
            updatedAt: createdAt,
        });
        tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(subscription);
        const result = await useCase.execute(tenantId);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledWith(tenantId);
        expect(result).toEqual({
            id: "subscription-2",
            tenantId,
            planId: "plan-id",
            status: subscription.status,
            activatedAt: subscription.activatedAt,
            createdAt: subscription.createdAt,
            updatedAt: subscription.updatedAt,
        });
    });

    it("should return all subscription properties correctly", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const subscription = makeTenantSubscription("subscription-123");
        tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(subscription);
        const result = await useCase.execute("tenant-id");
        expect(result.id).toBe(subscription.id);
        expect(result.tenantId).toBe(subscription.tenantId);
        expect(result.planId).toBe(subscription.planId);
        expect(result.status).toBe(subscription.status);
        expect(result.activatedAt).toBe(subscription.activatedAt);
        expect(result.createdAt).toBe(subscription.createdAt);
        expect(result.updatedAt).toBe(subscription.updatedAt);
    });

    it("should propagate repository errors when finding an active subscription", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const error = new Error("Database error");
        tenantSubscriptionRepository.findActiveByTenantId.mockRejectedValue(error);
        await expect(useCase.execute("tenant-id")).rejects.toThrow("Database error");
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
    });
});
