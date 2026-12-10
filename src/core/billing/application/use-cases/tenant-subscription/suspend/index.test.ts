import { TenantSubscription } from "../../../../domain/entities";
import { TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import { TenantSubscriptionRepositorySpy } from "../../../../test-doubles";
import { SuspendTenantSubscriptionUseCase } from "./index";

const makeTenantSubscription = (id = "subscription-id"): TenantSubscription => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return TenantSubscription.create({ id, tenantId: "tenant-id", planId: "plan-id", createdAt, updatedAt: createdAt });
};

describe("SuspendTenantSubscriptionUseCase", () => {
    const makeSut = () => {
        const tenantSubscriptionRepository = new TenantSubscriptionRepositorySpy();
        const useCase = new SuspendTenantSubscriptionUseCase(tenantSubscriptionRepository);
        return { useCase, tenantSubscriptionRepository };
    };

    it("should suspend a tenant subscription successfully", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const tenantId = "tenant-id";
        const subscription = makeTenantSubscription();
        const suspendSpy = jest.spyOn(subscription, "suspend");
        tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(subscription);
        const result = await useCase.execute(tenantId);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledWith(tenantId);
        expect(suspendSpy).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledWith(subscription);
        expect(result).toEqual({ id: subscription.id });
    });

    it("should throw TenantSubscriptionNotFoundError when no active subscription is found", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const tenantId = "tenant-id";
        tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(null);
        await expect(useCase.execute(tenantId)).rejects.toThrow(TenantSubscriptionNotFoundError);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledWith(tenantId);
        expect(tenantSubscriptionRepository.update).not.toHaveBeenCalled();
    });

    it("should suspend the subscription belonging to the provided tenant ID", async () => {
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
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledWith(subscription);
        expect(result).toEqual({ id: "subscription-2" });
    });

    it("should propagate repository errors when finding an active subscription", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const error = new Error("Database error");
        tenantSubscriptionRepository.findActiveByTenantId.mockRejectedValue(error);
        await expect(useCase.execute("tenant-id")).rejects.toThrow("Database error");
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).not.toHaveBeenCalled();
    });

    it("should propagate repository errors when updating the subscription", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const subscription = makeTenantSubscription();
        const error = new Error("Database error");
        tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(subscription);
        tenantSubscriptionRepository.update.mockRejectedValue(error);
        await expect(useCase.execute("tenant-id")).rejects.toThrow("Database error");
        expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledWith(subscription);
    });
});
