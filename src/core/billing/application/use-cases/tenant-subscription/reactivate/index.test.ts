import { TenantSubscription } from "../../../../domain/entities";
import { TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import { TenantSubscriptionRepositorySpy } from "../../../../test-doubles";
import { ReactivateTenantSubscriptionUseCase } from "./index";

const makeTenantSubscription = (id = "subscription-id"): TenantSubscription => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    const subscription = TenantSubscription.create({
        id,
        tenantId: "tenant-id",
        planId: "plan-id",
        createdAt,
        updatedAt: createdAt,
    });
    subscription.suspend();
    return subscription;
};

describe("ReactivateTenantSubscriptionUseCase", () => {
    const makeSut = () => {
        const tenantSubscriptionRepository = new TenantSubscriptionRepositorySpy();
        const useCase = new ReactivateTenantSubscriptionUseCase(tenantSubscriptionRepository);
        return { useCase, tenantSubscriptionRepository };
    };

    it("should reactivate a tenant subscription successfully", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const tenantId = "tenant-id";
        const subscription = makeTenantSubscription();
        const reactivateSpy = jest.spyOn(subscription, "reactivate");
        tenantSubscriptionRepository.findByTenantId.mockResolvedValue(subscription);
        const result = await useCase.execute(tenantId);
        expect(tenantSubscriptionRepository.findByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.findByTenantId).toHaveBeenCalledWith(tenantId);
        expect(reactivateSpy).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledWith(subscription);
        expect(result).toEqual({ id: subscription.id });
    });

    it("should throw TenantSubscriptionNotFoundError when no subscription is found", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const tenantId = "tenant-id";
        tenantSubscriptionRepository.findByTenantId.mockResolvedValue(null);
        await expect(useCase.execute(tenantId)).rejects.toThrow(TenantSubscriptionNotFoundError);
        expect(tenantSubscriptionRepository.findByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.findByTenantId).toHaveBeenCalledWith(tenantId);
        expect(tenantSubscriptionRepository.update).not.toHaveBeenCalled();
    });

    it("should reactivate the subscription belonging to the provided tenant ID", async () => {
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
        subscription.suspend();
        tenantSubscriptionRepository.findByTenantId.mockResolvedValue(subscription);
        const result = await useCase.execute(tenantId);
        expect(tenantSubscriptionRepository.findByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.findByTenantId).toHaveBeenCalledWith(tenantId);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledWith(subscription);
        expect(result).toEqual({ id: "subscription-2" });
    });

    it("should propagate repository errors when finding a subscription", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const error = new Error("Database error");
        tenantSubscriptionRepository.findByTenantId.mockRejectedValue(error);
        await expect(useCase.execute("tenant-id")).rejects.toThrow("Database error");
        expect(tenantSubscriptionRepository.findByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).not.toHaveBeenCalled();
    });

    it("should propagate repository errors when updating the subscription", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const subscription = makeTenantSubscription();
        const error = new Error("Database error");
        tenantSubscriptionRepository.findByTenantId.mockResolvedValue(subscription);
        tenantSubscriptionRepository.update.mockRejectedValue(error);
        await expect(useCase.execute("tenant-id")).rejects.toThrow("Database error");
        expect(tenantSubscriptionRepository.findByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledWith(subscription);
    });

    it("should not update the subscription when reactivation fails", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const subscription = TenantSubscription.create({
            id: "subscription-id",
            tenantId: "tenant-id",
            planId: "plan-id",
            createdAt: new Date("2025-01-01T00:00:00.000Z"),
            updatedAt: new Date("2025-01-01T00:00:00.000Z"),
        });
        tenantSubscriptionRepository.findByTenantId.mockResolvedValue(subscription);
        await expect(useCase.execute("tenant-id")).rejects.toThrow();
        expect(tenantSubscriptionRepository.update).not.toHaveBeenCalled();
    });
});
