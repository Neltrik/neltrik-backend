import { RESOURCE_STATUS } from "@/types/index";

import {
    CreateTenantSubscriptionOhsUseCaseSpy,
    DeleteTenantSubscriptionUseCaseSpy,
    GetActiveTenantSubscriptionOhsUseCaseSpy,
    GetTenantPlanOhsUseCaseSpy,
} from "../../test-doubles";
import { TenantSubscriptionApiImpl } from "./impl";
import type {
    CreateTenantSubscriptionResultDto,
    GetActiveTenantSubscriptionResponseDto,
    GetTenantPlanResponseDto,
} from "./result.dto";

const makeInput = (): CreateTenantSubscriptionResultDto => ({
    tenantId: "tenant-id",
    planId: "plan-id",
});

const makeActiveTenantSubscription = (): GetActiveTenantSubscriptionResponseDto => ({
    id: "subscription-id",
    tenantId: "tenant-id",
    planId: "plan-id",
    status: RESOURCE_STATUS.ACTIVE,
    activatedAt: new Date("2025-01-01T00:00:00.000Z"),
    createdAt: new Date("2025-01-01T00:00:00.000Z"),
    updatedAt: new Date("2025-01-01T00:00:00.000Z"),
});

const makeTenantPlan = (): GetTenantPlanResponseDto => ({
    id: "plan-id",
    code: "free",
    name: "Free Plan",
    storageBytes: 1073741824,
    maxUsers: 10,
    emailsPerMonth: 1000,
    isDefault: true,
    createdAt: new Date("2025-01-01T00:00:00.000Z"),
    updatedAt: new Date("2025-01-01T00:00:00.000Z"),
});

describe("TenantSubscriptionApiImpl", () => {
    const makeSut = () => {
        const createTenantSubscriptionOhsUseCase = new CreateTenantSubscriptionOhsUseCaseSpy();
        const deleteTenantSubscriptionUseCase = new DeleteTenantSubscriptionUseCaseSpy();
        const getActiveTenantSubscriptionOhsUseCase = new GetActiveTenantSubscriptionOhsUseCaseSpy();
        const getTenantPlanOhsUseCase = new GetTenantPlanOhsUseCaseSpy();
        const tenantSubscriptionApi = new TenantSubscriptionApiImpl(
            createTenantSubscriptionOhsUseCase,
            deleteTenantSubscriptionUseCase,
            getActiveTenantSubscriptionOhsUseCase,
            getTenantPlanOhsUseCase,
        );
        return {
            tenantSubscriptionApi,
            createTenantSubscriptionOhsUseCase,
            deleteTenantSubscriptionUseCase,
            getActiveTenantSubscriptionOhsUseCase,
            getTenantPlanOhsUseCase,
        };
    };

    describe("create", () => {
        it("should create a tenant subscription successfully", async () => {
            const { tenantSubscriptionApi, createTenantSubscriptionOhsUseCase } = makeSut();
            const input = makeInput();
            createTenantSubscriptionOhsUseCase.execute.mockResolvedValue({ id: "subscription-id" });
            await expect(tenantSubscriptionApi.create(input)).resolves.toBe("subscription-id");
            expect(createTenantSubscriptionOhsUseCase.execute).toHaveBeenCalledWith(input);
        });

        it("should propagate tenant subscription creation errors", async () => {
            const { tenantSubscriptionApi, createTenantSubscriptionOhsUseCase } = makeSut();
            createTenantSubscriptionOhsUseCase.execute.mockRejectedValue(new Error("Creation failed"));
            await expect(tenantSubscriptionApi.create(makeInput())).rejects.toThrow("Creation failed");
        });
    });

    describe("delete", () => {
        it("should delete a tenant subscription successfully", async () => {
            const { tenantSubscriptionApi, deleteTenantSubscriptionUseCase } = makeSut();
            await expect(tenantSubscriptionApi.delete("subscription-id")).resolves.toBeUndefined();
            expect(deleteTenantSubscriptionUseCase.execute).toHaveBeenCalledWith("subscription-id");
        });

        it("should propagate tenant subscription deletion errors", async () => {
            const { tenantSubscriptionApi, deleteTenantSubscriptionUseCase } = makeSut();
            deleteTenantSubscriptionUseCase.execute.mockRejectedValue(new Error("Deletion failed"));
            await expect(tenantSubscriptionApi.delete("subscription-id")).rejects.toThrow("Deletion failed");
        });
    });

    describe("get", () => {
        it("should return the tenant plan successfully", async () => {
            const { tenantSubscriptionApi, getTenantPlanOhsUseCase } = makeSut();
            const tenantPlan = makeTenantPlan();
            getTenantPlanOhsUseCase.execute.mockResolvedValue(tenantPlan);
            await expect(tenantSubscriptionApi.get("tenant-id")).resolves.toBe(tenantPlan);
            expect(getTenantPlanOhsUseCase.execute).toHaveBeenCalledWith("tenant-id");
        });

        it("should propagate tenant plan retrieval errors", async () => {
            const { tenantSubscriptionApi, getTenantPlanOhsUseCase } = makeSut();
            getTenantPlanOhsUseCase.execute.mockRejectedValue(new Error("Plan not found"));
            await expect(tenantSubscriptionApi.get("tenant-id")).rejects.toThrow("Plan not found");
        });
    });

    describe("getActive", () => {
        it("should return the active tenant subscription successfully", async () => {
            const { tenantSubscriptionApi, getActiveTenantSubscriptionOhsUseCase } = makeSut();
            const subscription = makeActiveTenantSubscription();
            getActiveTenantSubscriptionOhsUseCase.execute.mockResolvedValue(subscription);
            await expect(tenantSubscriptionApi.getActive("tenant-id")).resolves.toBe(subscription);
            expect(getActiveTenantSubscriptionOhsUseCase.execute).toHaveBeenCalledWith("tenant-id");
        });

        it("should propagate active tenant subscription retrieval errors", async () => {
            const { tenantSubscriptionApi, getActiveTenantSubscriptionOhsUseCase } = makeSut();
            getActiveTenantSubscriptionOhsUseCase.execute.mockRejectedValue(new Error("Subscription not found"));
            await expect(tenantSubscriptionApi.getActive("tenant-id")).rejects.toThrow("Subscription not found");
        });
    });
});
