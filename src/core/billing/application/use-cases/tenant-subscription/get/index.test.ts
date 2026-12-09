import { RESOURCE_STATUS } from "@/types/index";

import { TenantSubscription } from "../../../../domain/entities";
import { TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import type { TenantSubscriptionProps } from "../../../../domain/types";
import { TenantSubscriptionRepositorySpy } from "../../../../test-doubles";
import { GetTenantSubscriptionUseCase } from "./index";

describe("GetTenantSubscriptionUseCase", () => {
    const makeSut = () => {
        const tenantSubscriptionRepository = new TenantSubscriptionRepositorySpy();
        const getTenantSubscriptionUseCase = new GetTenantSubscriptionUseCase(tenantSubscriptionRepository);
        return { getTenantSubscriptionUseCase, tenantSubscriptionRepository };
    };
    const makeInput = (): string => "tenant-subscription-id";
    const createTenantSubscriptionProps = (): TenantSubscriptionProps => {
        const createdAt = new Date("2025-01-01T00:00:00.000Z");
        return {
            id: "tenant-subscription-id",
            tenantId: "tenant-id",
            planId: "plan-id",
            status: RESOURCE_STATUS.ACTIVE,
            activatedAt: createdAt,
            createdAt,
            updatedAt: createdAt,
        };
    };

    describe("execute", () => {
        it("should get the tenant subscription and return its properties", async () => {
            const { getTenantSubscriptionUseCase, tenantSubscriptionRepository } = makeSut();
            const input = makeInput();
            const subscription = TenantSubscription.restore(createTenantSubscriptionProps());
            tenantSubscriptionRepository.get.mockResolvedValue(subscription);
            await expect(getTenantSubscriptionUseCase.execute(input)).resolves.toEqual({
                id: subscription.id,
                tenantId: subscription.tenantId,
                planId: subscription.planId,
                status: subscription.status,
                activatedAt: subscription.activatedAt,
                createdAt: subscription.createdAt,
                updatedAt: subscription.updatedAt,
            });
            expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
            expect(tenantSubscriptionRepository.get).toHaveBeenCalledWith(input);
        });

        it("should throw TenantSubscriptionNotFoundError when the subscription does not exist", async () => {
            const { getTenantSubscriptionUseCase, tenantSubscriptionRepository } = makeSut();
            const input = makeInput();
            tenantSubscriptionRepository.get.mockResolvedValue(null);
            await expect(getTenantSubscriptionUseCase.execute(input)).rejects.toThrow(TenantSubscriptionNotFoundError);
            expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
            expect(tenantSubscriptionRepository.get).toHaveBeenCalledWith(input);
        });

        it("should propagate errors when getting the tenant subscription", async () => {
            const { getTenantSubscriptionUseCase, tenantSubscriptionRepository } = makeSut();
            const input = makeInput();
            tenantSubscriptionRepository.get.mockRejectedValue(new Error("Failed to get tenant subscription"));
            await expect(getTenantSubscriptionUseCase.execute(input)).rejects.toThrow(
                "Failed to get tenant subscription",
            );
            expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
            expect(tenantSubscriptionRepository.get).toHaveBeenCalledWith(input);
        });

        it("should return a suspended subscription", async () => {
            const { getTenantSubscriptionUseCase, tenantSubscriptionRepository } = makeSut();
            const input = makeInput();
            const subscription = TenantSubscription.restore({
                ...createTenantSubscriptionProps(),
                status: RESOURCE_STATUS.SUSPENDED,
            });
            tenantSubscriptionRepository.get.mockResolvedValue(subscription);
            await expect(getTenantSubscriptionUseCase.execute(input)).resolves.toEqual({
                id: subscription.id,
                tenantId: subscription.tenantId,
                planId: subscription.planId,
                status: RESOURCE_STATUS.SUSPENDED,
                activatedAt: subscription.activatedAt,
                createdAt: subscription.createdAt,
                updatedAt: subscription.updatedAt,
            });
            expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
            expect(tenantSubscriptionRepository.get).toHaveBeenCalledWith(input);
        });
    });
});
