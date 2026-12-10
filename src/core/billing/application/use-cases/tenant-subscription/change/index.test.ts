import { Plan } from "../../../../domain/entities";
import { TenantSubscription } from "../../../../domain/entities";
import { PlanNotFoundError, TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import { PlanRepositorySpy, TenantSubscriptionRepositorySpy } from "../../../../test-doubles";
import { ChangeTenantSubscriptionPlanUseCase } from "./index";
import type { ChangeTenantSubscriptionPlanInput } from "./input";

const makeInput = (): ChangeTenantSubscriptionPlanInput => ({ id: "subscription-id", planId: "new-plan-id" });

const makeTenantSubscription = (id = "subscription-id"): TenantSubscription => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return TenantSubscription.create({ id, tenantId: "tenant-id", planId: "plan-id", createdAt, updatedAt: createdAt });
};

const makePlan = (id = "new-plan-id"): Plan => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return Plan.create({
        id,
        name: "New Plan",
        createdAt,
        updatedAt: createdAt,
        code: "enterprise",
        emailsPerMonth: 2,
        maxUsers: 2,
        storageBytes: 2,
    });
};

describe("ChangeTenantSubscriptionPlanUseCase", () => {
    const makeSut = () => {
        const planRepository = new PlanRepositorySpy();
        const tenantSubscriptionRepository = new TenantSubscriptionRepositorySpy();
        const useCase = new ChangeTenantSubscriptionPlanUseCase(planRepository, tenantSubscriptionRepository);
        return { useCase, planRepository, tenantSubscriptionRepository };
    };

    it("should change the tenant subscription plan successfully", async () => {
        const { useCase, planRepository, tenantSubscriptionRepository } = makeSut();
        const input = makeInput();
        const subscription = makeTenantSubscription();
        const plan = makePlan();
        const changePlanSpy = jest.spyOn(subscription, "changePlan");
        tenantSubscriptionRepository.get.mockResolvedValue(subscription);
        planRepository.get.mockResolvedValue(plan);
        const result = await useCase.execute(input);
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledWith(input.id);
        expect(planRepository.get).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledWith(input.planId);
        expect(changePlanSpy).toHaveBeenCalledTimes(1);
        expect(changePlanSpy).toHaveBeenCalledWith(input.planId);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledWith(subscription);
        expect(result).toEqual({ id: subscription.id });
    });

    it("should throw TenantSubscriptionNotFoundError when no subscription is found", async () => {
        const { useCase, planRepository, tenantSubscriptionRepository } = makeSut();
        const input = makeInput();
        tenantSubscriptionRepository.get.mockResolvedValue(null);
        await expect(useCase.execute(input)).rejects.toThrow(TenantSubscriptionNotFoundError);
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledWith(input.id);
        expect(planRepository.get).not.toHaveBeenCalled();
        expect(tenantSubscriptionRepository.update).not.toHaveBeenCalled();
    });

    it("should throw PlanNotFoundError when the plan does not exist", async () => {
        const { useCase, planRepository, tenantSubscriptionRepository } = makeSut();
        const input = makeInput();
        const subscription = makeTenantSubscription();
        tenantSubscriptionRepository.get.mockResolvedValue(subscription);
        planRepository.get.mockResolvedValue(null);
        await expect(useCase.execute(input)).rejects.toThrow(PlanNotFoundError);
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledWith(input.id);
        expect(planRepository.get).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledWith(input.planId);
        expect(tenantSubscriptionRepository.update).not.toHaveBeenCalled();
    });

    it("should change the plan belonging to the provided subscription ID", async () => {
        const { useCase, planRepository, tenantSubscriptionRepository } = makeSut();
        const input: ChangeTenantSubscriptionPlanInput = { id: "another-subscription-id", planId: "another-plan-id" };
        const subscription = makeTenantSubscription(input.id);
        const plan = makePlan(input.planId);
        tenantSubscriptionRepository.get.mockResolvedValue(subscription);
        planRepository.get.mockResolvedValue(plan);
        const result = await useCase.execute(input);
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledWith(input.id);
        expect(planRepository.get).toHaveBeenCalledWith(input.planId);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledWith(subscription);
        expect(result).toEqual({ id: input.id });
    });

    it("should propagate repository errors when finding a subscription", async () => {
        const { useCase, planRepository, tenantSubscriptionRepository } = makeSut();
        const error = new Error("Database error");
        tenantSubscriptionRepository.get.mockRejectedValue(error);
        await expect(useCase.execute(makeInput())).rejects.toThrow("Database error");
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
        expect(planRepository.get).not.toHaveBeenCalled();
        expect(tenantSubscriptionRepository.update).not.toHaveBeenCalled();
    });

    it("should propagate repository errors when finding a plan", async () => {
        const { useCase, planRepository, tenantSubscriptionRepository } = makeSut();
        const subscription = makeTenantSubscription();
        const error = new Error("Database error");
        tenantSubscriptionRepository.get.mockResolvedValue(subscription);
        planRepository.get.mockRejectedValue(error);
        await expect(useCase.execute(makeInput())).rejects.toThrow("Database error");
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).not.toHaveBeenCalled();
    });

    it("should propagate repository errors when updating the subscription", async () => {
        const { useCase, planRepository, tenantSubscriptionRepository } = makeSut();
        const subscription = makeTenantSubscription();
        const plan = makePlan();
        const error = new Error("Database error");
        tenantSubscriptionRepository.get.mockResolvedValue(subscription);
        planRepository.get.mockResolvedValue(plan);
        tenantSubscriptionRepository.update.mockRejectedValue(error);
        await expect(useCase.execute(makeInput())).rejects.toThrow("Database error");
        expect(tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.update).toHaveBeenCalledWith(subscription);
    });
});
