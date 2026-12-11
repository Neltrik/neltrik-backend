import { RESOURCE_STATUS } from "@/types/index";

import {
    CreateTenantSubscriptionOhsUseCaseSpy,
    DeleteTenantSubscriptionUseCaseSpy,
    GetActiveTenantSubscriptionOhsUseCaseSpy,
} from "../../test-doubles";
import { TenantSubscriptionApiImpl } from "./impl";
import { CreateTenantSubscriptionResultDto, GetActiveTenantSubscriptionResponseDto } from "./result.dto";

const makeInput = (): CreateTenantSubscriptionResultDto => ({ tenantId: "tenant-id", planId: "plan-id" });

const makeActiveTenantSubscription = (): GetActiveTenantSubscriptionResponseDto => ({
    id: "subscription-id",
    tenantId: "tenant-id",
    planId: "plan-id",
    status: RESOURCE_STATUS.ACTIVE,
    activatedAt: new Date("2025-01-01T00:00:00.000Z"),
    createdAt: new Date("2025-01-01T00:00:00.000Z"),
    updatedAt: new Date("2025-01-01T00:00:00.000Z"),
});

describe("TenantSubscriptionApiImpl", () => {
    const makeSut = () => {
        const createTenantSubscriptionOhsUseCase = new CreateTenantSubscriptionOhsUseCaseSpy();
        const deleteTenantSubscriptionUseCase = new DeleteTenantSubscriptionUseCaseSpy();
        const getActiveTenantSubscriptionOhsUseCase = new GetActiveTenantSubscriptionOhsUseCaseSpy();
        const tenantSubscriptionApi = new TenantSubscriptionApiImpl(
            createTenantSubscriptionOhsUseCase,
            deleteTenantSubscriptionUseCase,
            getActiveTenantSubscriptionOhsUseCase,
        );
        return {
            tenantSubscriptionApi,
            createTenantSubscriptionOhsUseCase,
            deleteTenantSubscriptionUseCase,
            getActiveTenantSubscriptionOhsUseCase,
        };
    };

    describe("create", () => {
        it("should create a tenant subscription successfully and return its id", async () => {
            const { tenantSubscriptionApi, createTenantSubscriptionOhsUseCase } = makeSut();
            const input = makeInput();
            createTenantSubscriptionOhsUseCase.execute.mockResolvedValue({ id: "subscription-id" });
            await expect(tenantSubscriptionApi.create(input)).resolves.toBe("subscription-id");
            expect(createTenantSubscriptionOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(createTenantSubscriptionOhsUseCase.execute).toHaveBeenCalledWith(input);
        });

        it("should propagate tenant subscription creation errors", async () => {
            const { tenantSubscriptionApi, createTenantSubscriptionOhsUseCase } = makeSut();
            const input = makeInput();
            createTenantSubscriptionOhsUseCase.execute.mockRejectedValue(
                new Error("Failed to create tenant subscription"),
            );
            await expect(tenantSubscriptionApi.create(input)).rejects.toThrow("Failed to create tenant subscription");
            expect(createTenantSubscriptionOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(createTenantSubscriptionOhsUseCase.execute).toHaveBeenCalledWith(input);
        });
    });

    describe("delete", () => {
        it("should delete a tenant subscription successfully", async () => {
            const { tenantSubscriptionApi, deleteTenantSubscriptionUseCase } = makeSut();
            deleteTenantSubscriptionUseCase.execute.mockResolvedValue(undefined);
            await expect(tenantSubscriptionApi.delete("subscription-id")).resolves.toBeUndefined();
            expect(deleteTenantSubscriptionUseCase.execute).toHaveBeenCalledTimes(1);
            expect(deleteTenantSubscriptionUseCase.execute).toHaveBeenCalledWith("subscription-id");
        });

        it("should propagate tenant subscription deletion errors", async () => {
            const { tenantSubscriptionApi, deleteTenantSubscriptionUseCase } = makeSut();
            deleteTenantSubscriptionUseCase.execute.mockRejectedValue(
                new Error("Failed to delete tenant subscription"),
            );
            await expect(tenantSubscriptionApi.delete("subscription-id")).rejects.toThrow(
                "Failed to delete tenant subscription",
            );
            expect(deleteTenantSubscriptionUseCase.execute).toHaveBeenCalledTimes(1);
            expect(deleteTenantSubscriptionUseCase.execute).toHaveBeenCalledWith("subscription-id");
        });
    });

    describe("getActive", () => {
        it("should return the active tenant subscription successfully", async () => {
            const { tenantSubscriptionApi, getActiveTenantSubscriptionOhsUseCase } = makeSut();
            const subscription = makeActiveTenantSubscription();
            getActiveTenantSubscriptionOhsUseCase.execute.mockResolvedValue(subscription);
            await expect(tenantSubscriptionApi.getActive("tenant-id")).resolves.toBe(subscription);
            expect(getActiveTenantSubscriptionOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(getActiveTenantSubscriptionOhsUseCase.execute).toHaveBeenCalledWith("tenant-id");
        });

        it("should propagate active tenant subscription retrieval errors", async () => {
            const { tenantSubscriptionApi, getActiveTenantSubscriptionOhsUseCase } = makeSut();
            getActiveTenantSubscriptionOhsUseCase.execute.mockRejectedValue(new Error("Tenant subscription not found"));
            await expect(tenantSubscriptionApi.getActive("tenant-id")).rejects.toThrow("Tenant subscription not found");
            expect(getActiveTenantSubscriptionOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(getActiveTenantSubscriptionOhsUseCase.execute).toHaveBeenCalledWith("tenant-id");
        });
    });

    describe("CreateTenantSubscriptionResultDto", () => {
        it("should represent a tenant subscription creation result", () => {
            const dto = new CreateTenantSubscriptionResultDto();
            dto.tenantId = "tenant-id";
            dto.planId = "plan-id";
            expect(dto).toEqual({ tenantId: "tenant-id", planId: "plan-id" });
        });
    });

    describe("GetActiveTenantSubscriptionResponseDto", () => {
        it("should represent an active tenant subscription result", () => {
            const dto = new GetActiveTenantSubscriptionResponseDto();
            dto.id = "subscription-id";
            dto.tenantId = "tenant-id";
            dto.planId = "plan-id";
            dto.status = RESOURCE_STATUS.ACTIVE;
            dto.activatedAt = new Date("2025-01-01T00:00:00.000Z");
            dto.createdAt = new Date("2025-01-01T00:00:00.000Z");
            dto.updatedAt = new Date("2025-01-01T00:00:00.000Z");
            expect(dto).toEqual({
                id: "subscription-id",
                tenantId: "tenant-id",
                planId: "plan-id",
                status: RESOURCE_STATUS.ACTIVE,
                activatedAt: new Date("2025-01-01T00:00:00.000Z"),
                createdAt: new Date("2025-01-01T00:00:00.000Z"),
                updatedAt: new Date("2025-01-01T00:00:00.000Z"),
            });
        });
    });
});
