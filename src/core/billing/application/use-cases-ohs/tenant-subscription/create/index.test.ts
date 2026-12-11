import type { IdGenerator } from "@/shared/id-generator";

import { Plan, TenantSubscription } from "../../../../domain/entities";
import { PlanNotFoundError, TenantSubscriptionAlreadyActiveError } from "../../../../domain/errors";
import { PlanRepositorySpy, TenantSubscriptionRepositorySpy } from "../../../../test-doubles";
import { CreateTenantSubscriptionOhsUseCase } from "./index";
import type { CreateTenantSubscriptionOhsInput } from "./input";

describe("CreateTenantSubscriptionOhsUseCase", () => {
    const makeSut = () => {
        const idGenerator = { generate: jest.fn().mockReturnValue("subscription-id") } satisfies IdGenerator;
        const planRepository = new PlanRepositorySpy();
        planRepository.get.mockResolvedValue(
            Plan.restore({
                id: "plan-id",
                code: "free",
                name: "Basic Plan",
                storageBytes: 1024,
                maxUsers: 5,
                emailsPerMonth: 1000,
                isDefault: false,
                createdAt: new Date("2025-01-01T00:00:00.000Z"),
                updatedAt: new Date("2025-01-01T00:00:00.000Z"),
            }),
        );
        const tenantSubscriptionRepository = new TenantSubscriptionRepositorySpy();
        const useCase = new CreateTenantSubscriptionOhsUseCase(
            idGenerator,
            planRepository,
            tenantSubscriptionRepository,
        );
        return { useCase, idGenerator, planRepository, tenantSubscriptionRepository };
    };
    const input: CreateTenantSubscriptionOhsInput = { tenantId: "tenant-id", planId: "plan-id" };

    describe("execute", () => {
        it("should create the tenant subscription successfully", async () => {
            const sut = makeSut();
            sut.tenantSubscriptionRepository.create.mockImplementation((subscription) => Promise.resolve(subscription));
            await expect(sut.useCase.execute(input)).resolves.toEqual({ id: "subscription-id" });
            expect(sut.planRepository.get).toHaveBeenCalledTimes(1);
            expect(sut.planRepository.get).toHaveBeenCalledWith("plan-id");
            expect(sut.tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledTimes(1);
            expect(sut.tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledWith("tenant-id");
            expect(sut.idGenerator.generate).toHaveBeenCalledTimes(1);
            expect(sut.tenantSubscriptionRepository.create).toHaveBeenCalledTimes(1);
            expect(sut.tenantSubscriptionRepository.create).toHaveBeenCalledWith(
                expect.objectContaining({ id: "subscription-id", tenantId: "tenant-id", planId: "plan-id" }),
            );
        });

        it("should throw PlanNotFoundError when plan does not exist", async () => {
            const sut = makeSut();
            sut.planRepository.get.mockResolvedValue(null);
            await expect(sut.useCase.execute(input)).rejects.toThrow(PlanNotFoundError);
            expect(sut.planRepository.get).toHaveBeenCalledTimes(1);
            expect(sut.planRepository.get).toHaveBeenCalledWith("plan-id");
            expect(sut.tenantSubscriptionRepository.findActiveByTenantId).not.toHaveBeenCalled();
            expect(sut.idGenerator.generate).not.toHaveBeenCalled();
            expect(sut.tenantSubscriptionRepository.create).not.toHaveBeenCalled();
        });

        it("should throw TenantSubscriptionAlreadyActiveError when subscription already exists", async () => {
            const sut = makeSut();
            sut.tenantSubscriptionRepository.findActiveByTenantId.mockResolvedValue(
                TenantSubscription.create({
                    id: "existing-id",
                    tenantId: "tenant-id",
                    planId: "plan-id",
                    createdAt: new Date(),
                    updatedAt: new Date(),
                }),
            );
            await expect(sut.useCase.execute(input)).rejects.toThrow(TenantSubscriptionAlreadyActiveError);
            expect(sut.planRepository.get).toHaveBeenCalledWith("plan-id");
            expect(sut.tenantSubscriptionRepository.findActiveByTenantId).toHaveBeenCalledWith("tenant-id");
            expect(sut.idGenerator.generate).not.toHaveBeenCalled();
            expect(sut.tenantSubscriptionRepository.create).not.toHaveBeenCalled();
        });

        it.each([
            [
                "plan repository",
                (sut: ReturnType<typeof makeSut>) => sut.planRepository.get.mockRejectedValue(new Error("Plan error")),
                "Plan error",
            ],
            [
                "active subscription lookup",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.tenantSubscriptionRepository.findActiveByTenantId.mockRejectedValue(
                        new Error("Subscription lookup error"),
                    ),
                "Subscription lookup error",
            ],
            [
                "subscription creation",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.tenantSubscriptionRepository.create.mockRejectedValue(new Error("Creation error")),
                "Creation error",
            ],
        ])("should propagate %s errors", async (_source, setup, error) => {
            const sut = makeSut();
            setup(sut);
            await expect(sut.useCase.execute(input)).rejects.toThrow(error);
        });
    });
});
