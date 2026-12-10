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
        const id = "subscription-id";
        const subscription = makeTenantSubscription();
        const reactivateSpy = jest.spyOn(subscription, "reactivate");
        tenantSubscriptionRepository.get.mockResolvedValue(subscription);
        const result = await useCase.execute(id);
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledWith(id);
        expect(reactivateSpy).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledWith(subscription);
        expect(result).toEqual({ id: subscription.id });
    });

    it("should throw TenantSubscriptionNotFoundError when no subscription is found", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const id = "subscription-id";
        tenantSubscriptionRepository.get.mockResolvedValue(null);
        await expect(useCase.execute(id)).rejects.toThrow(TenantSubscriptionNotFoundError);
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledWith(id);
        expect(tenantSubscriptionRepository.update).not.toHaveBeenCalled();
    });

    it("should reactivate the subscription belonging to the provided ID", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const id = "another-subscription-id";
        const subscription = makeTenantSubscription(id);
        tenantSubscriptionRepository.get.mockResolvedValue(subscription);
        const result = await useCase.execute(id);
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledWith(id);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledWith(subscription);
        expect(result).toEqual({ id });
    });

    it("should propagate repository errors when finding a subscription", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const error = new Error("Database error");
        tenantSubscriptionRepository.get.mockRejectedValue(error);
        await expect(useCase.execute("subscription-id")).rejects.toThrow("Database error");
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).not.toHaveBeenCalled();
    });

    it("should propagate repository errors when updating the subscription", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const subscription = makeTenantSubscription();
        const error = new Error("Database error");
        tenantSubscriptionRepository.get.mockResolvedValue(subscription);
        tenantSubscriptionRepository.update.mockRejectedValue(error);
        await expect(useCase.execute("subscription-id")).rejects.toThrow("Database error");
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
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
        tenantSubscriptionRepository.get.mockResolvedValue(subscription);
        await expect(useCase.execute("subscription-id")).rejects.toThrow();
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).not.toHaveBeenCalled();
    });
});
