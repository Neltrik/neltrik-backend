import type { IdGenerator } from "@/shared/id-generator";
import { RESOURCE_STATUS } from "@/types/index";

import { Plan, TenantSubscription } from "../../../../domain/entities";
import { PlanNotFoundError, TenantSubscriptionAlreadyActiveError } from "../../../../domain/errors";
import type { PlanProps, TenantSubscriptionProps } from "../../../../domain/types";
import { PlanRepositorySpy, TenantSubscriptionRepositorySpy } from "../../../../test-doubles";
import { CreateTenantSubscriptionUseCase } from "./index";
import type { CreateTenantSubscriptionInput } from "./input";

describe("CreateTenantSubscriptionUseCase", () => {
    const makeSut = () => {
        const generateMock = jest.fn().mockReturnValue("tenant-subscription-id");
        const idGenerator = { generate: generateMock } satisfies IdGenerator;
        const planRepository = new PlanRepositorySpy();
        const tenantSubscriptionRepository = new TenantSubscriptionRepositorySpy();
        const createTenantSubscriptionUseCase = new CreateTenantSubscriptionUseCase(
            idGenerator,
            planRepository,
            tenantSubscriptionRepository,
        );
        return { createTenantSubscriptionUseCase, idGenerator, planRepository, tenantSubscriptionRepository };
    };
    const makeInput = (): CreateTenantSubscriptionInput => ({
        tenantId: "tenant-id",
        planId: "plan-id",
    });
    const createPlanProps = (): PlanProps => {
        const createdAt = new Date("2025-01-01T00:00:00.000Z");
        return {
            id: "plan-id",
            code: "free",
            name: "Basic Plan",
            storageBytes: 1024,
            maxUsers: 5,
            emailsPerMonth: 1000,
            isDefault: false,
            createdAt,
            updatedAt: createdAt,
        };
    };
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
        it("should create the tenant subscription and return its id", async () => {
            const { createTenantSubscriptionUseCase, idGenerator, planRepository, tenantSubscriptionRepository } =
                makeSut();
            const input = makeInput();
            planRepository.get.mockResolvedValue(Plan.restore(createPlanProps()));
            tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(null);
            tenantSubscriptionRepository.create.mockImplementation((subscription) => Promise.resolve(subscription));
            await expect(createTenantSubscriptionUseCase.execute(input)).resolves.toEqual({
                id: "tenant-subscription-id",
            });
            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(planRepository.get).toHaveBeenCalledWith(input.planId);
            expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
            expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledWith(input.tenantId);
            expect(idGenerator.generate).toHaveBeenCalledTimes(1);
            expect(tenantSubscriptionRepository.create).toHaveBeenCalledTimes(1);
            const createdSubscription = tenantSubscriptionRepository.create.mock.calls[0]?.[0];
            expect(createdSubscription).toBeDefined();
            if (!createdSubscription) {
                throw new Error("Tenant subscription was not created");
            }
            expect(createdSubscription).toBeInstanceOf(TenantSubscription);
            expect(createdSubscription.id).toBe("tenant-subscription-id");
            expect(createdSubscription.tenantId).toBe(input.tenantId);
            expect(createdSubscription.planId).toBe(input.planId);
            expect(createdSubscription.status).toBe(RESOURCE_STATUS.ACTIVE);
            expect(createdSubscription.activatedAt).toBeInstanceOf(Date);
            expect(createdSubscription.createdAt).toBeInstanceOf(Date);
            expect(createdSubscription.updatedAt).toBeInstanceOf(Date);
            expect(createdSubscription.activatedAt).toEqual(createdSubscription.createdAt);
            expect(createdSubscription.updatedAt).toEqual(createdSubscription.createdAt);
        });

        it("should throw PlanNotFoundError when the plan does not exist", async () => {
            const { createTenantSubscriptionUseCase, idGenerator, planRepository, tenantSubscriptionRepository } =
                makeSut();
            const input = makeInput();
            planRepository.get.mockResolvedValue(null);
            await expect(createTenantSubscriptionUseCase.execute(input)).rejects.toThrow(PlanNotFoundError);
            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(planRepository.get).toHaveBeenCalledWith(input.planId);
            expect(tenantSubscriptionRepository.findActiveByTenantId).not.toHaveBeenCalled();
            expect(idGenerator.generate).not.toHaveBeenCalled();
            expect(tenantSubscriptionRepository.create).not.toHaveBeenCalled();
        });

        it("should throw TenantSubscriptionAlreadyActiveError when the tenant already has an active subscription", async () => {
            const { createTenantSubscriptionUseCase, idGenerator, planRepository, tenantSubscriptionRepository } =
                makeSut();
            const input = makeInput();
            planRepository.get.mockResolvedValue(Plan.restore(createPlanProps()));
            tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(
                TenantSubscription.restore(createTenantSubscriptionProps()),
            );
            await expect(createTenantSubscriptionUseCase.execute(input)).rejects.toThrow(
                TenantSubscriptionAlreadyActiveError,
            );
            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(planRepository.get).toHaveBeenCalledWith(input.planId);
            expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
            expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledWith(input.tenantId);
            expect(idGenerator.generate).not.toHaveBeenCalled();
            expect(tenantSubscriptionRepository.create).not.toHaveBeenCalled();
        });

        it("should propagate errors when getting the plan", async () => {
            const { createTenantSubscriptionUseCase, idGenerator, planRepository, tenantSubscriptionRepository } =
                makeSut();
            const input = makeInput();
            planRepository.get.mockRejectedValue(new Error("Failed to get plan"));
            await expect(createTenantSubscriptionUseCase.execute(input)).rejects.toThrow("Failed to get plan");
            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(planRepository.get).toHaveBeenCalledWith(input.planId);
            expect(tenantSubscriptionRepository.findActiveByTenantId).not.toHaveBeenCalled();
            expect(idGenerator.generate).not.toHaveBeenCalled();
            expect(tenantSubscriptionRepository.create).not.toHaveBeenCalled();
        });

        it("should propagate errors when checking for an active subscription", async () => {
            const { createTenantSubscriptionUseCase, idGenerator, planRepository, tenantSubscriptionRepository } =
                makeSut();
            const input = makeInput();
            planRepository.get.mockResolvedValue(Plan.restore(createPlanProps()));
            tenantSubscriptionRepository.findActiveByTenantId.mockRejectedValue(
                new Error("Failed to check active subscription"),
            );
            await expect(createTenantSubscriptionUseCase.execute(input)).rejects.toThrow(
                "Failed to check active subscription",
            );
            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
            expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledWith(input.tenantId);
            expect(idGenerator.generate).not.toHaveBeenCalled();
            expect(tenantSubscriptionRepository.create).not.toHaveBeenCalled();
        });

        it("should propagate errors when creating the tenant subscription", async () => {
            const { createTenantSubscriptionUseCase, idGenerator, planRepository, tenantSubscriptionRepository } =
                makeSut();
            const input = makeInput();
            planRepository.get.mockResolvedValue(Plan.restore(createPlanProps()));
            tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(null);
            tenantSubscriptionRepository.create.mockRejectedValue(new Error("Failed to create tenant subscription"));
            await expect(createTenantSubscriptionUseCase.execute(input)).rejects.toThrow(
                "Failed to create tenant subscription",
            );
            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
            expect(idGenerator.generate).toHaveBeenCalledTimes(1);
            expect(tenantSubscriptionRepository.create).toHaveBeenCalledTimes(1);
        });
    });
});
