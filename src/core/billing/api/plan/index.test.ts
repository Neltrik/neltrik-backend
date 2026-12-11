import { GetPlanLimitsOhsUseCaseSpy, GetTenantPlanOhsUseCaseSpy } from "../../test-doubles";
import { PlanApiImpl } from "./impl";
import { GetPlanLimitsResponseDto, GetTenantPlanResponseDto } from "./result.dto";

const makePlanLimits = (): GetPlanLimitsResponseDto => ({
    storageBytes: 1073741824,
    maxUsers: 10,
    emailsPerMonth: 1000,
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

describe("PlanApiImpl", () => {
    const makeSut = () => {
        const getPlanLimitsOhsUseCase = new GetPlanLimitsOhsUseCaseSpy();
        const getTenantPlanOhsUseCase = new GetTenantPlanOhsUseCaseSpy();
        const planApi = new PlanApiImpl(getPlanLimitsOhsUseCase, getTenantPlanOhsUseCase);
        return { planApi, getPlanLimitsOhsUseCase, getTenantPlanOhsUseCase };
    };

    describe("getPlanLimits", () => {
        it("should return plan limits successfully", async () => {
            const { planApi, getPlanLimitsOhsUseCase } = makeSut();
            const planLimits = makePlanLimits();
            getPlanLimitsOhsUseCase.execute.mockResolvedValue(planLimits);
            await expect(planApi.getPlanLimits("plan-id")).resolves.toBe(planLimits);
            expect(getPlanLimitsOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(getPlanLimitsOhsUseCase.execute).toHaveBeenCalledWith("plan-id");
        });

        it("should return null limits when the plan has unlimited limits", async () => {
            const { planApi, getPlanLimitsOhsUseCase } = makeSut();
            const planLimits: GetPlanLimitsResponseDto = { storageBytes: null, maxUsers: null, emailsPerMonth: null };
            getPlanLimitsOhsUseCase.execute.mockResolvedValue(planLimits);
            await expect(planApi.getPlanLimits("plan-id")).resolves.toEqual(planLimits);
            expect(getPlanLimitsOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(getPlanLimitsOhsUseCase.execute).toHaveBeenCalledWith("plan-id");
        });

        it("should propagate plan limits retrieval errors", async () => {
            const { planApi, getPlanLimitsOhsUseCase } = makeSut();
            getPlanLimitsOhsUseCase.execute.mockRejectedValue(new Error("Plan not found"));
            await expect(planApi.getPlanLimits("plan-id")).rejects.toThrow("Plan not found");
            expect(getPlanLimitsOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(getPlanLimitsOhsUseCase.execute).toHaveBeenCalledWith("plan-id");
        });
    });

    describe("get", () => {
        it("should return the tenant plan successfully", async () => {
            const { planApi, getTenantPlanOhsUseCase } = makeSut();
            const tenantPlan = makeTenantPlan();
            getTenantPlanOhsUseCase.execute.mockResolvedValue(tenantPlan);
            await expect(planApi.get("tenant-id")).resolves.toBe(tenantPlan);
            expect(getTenantPlanOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(getTenantPlanOhsUseCase.execute).toHaveBeenCalledWith("tenant-id");
        });

        it("should return null limits when the tenant plan has unlimited limits", async () => {
            const { planApi, getTenantPlanOhsUseCase } = makeSut();
            const tenantPlan: GetTenantPlanResponseDto = {
                ...makeTenantPlan(),
                storageBytes: null,
                maxUsers: null,
                emailsPerMonth: null,
            };
            getTenantPlanOhsUseCase.execute.mockResolvedValue(tenantPlan);
            await expect(planApi.get("tenant-id")).resolves.toEqual(tenantPlan);
            expect(getTenantPlanOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(getTenantPlanOhsUseCase.execute).toHaveBeenCalledWith("tenant-id");
        });

        it("should propagate tenant plan retrieval errors", async () => {
            const { planApi, getTenantPlanOhsUseCase } = makeSut();
            getTenantPlanOhsUseCase.execute.mockRejectedValue(new Error("Tenant subscription not found"));
            await expect(planApi.get("tenant-id")).rejects.toThrow("Tenant subscription not found");
            expect(getTenantPlanOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(getTenantPlanOhsUseCase.execute).toHaveBeenCalledWith("tenant-id");
        });
    });

    describe("GetPlanLimitsResponseDto", () => {
        it("should represent a plan limits result", () => {
            const dto = new GetPlanLimitsResponseDto();
            dto.storageBytes = 1073741824;
            dto.maxUsers = 10;
            dto.emailsPerMonth = 1000;
            expect(dto).toEqual({ storageBytes: 1073741824, maxUsers: 10, emailsPerMonth: 1000 });
        });

        it("should represent unlimited plan limits", () => {
            const dto = new GetPlanLimitsResponseDto();
            dto.storageBytes = null;
            dto.maxUsers = null;
            dto.emailsPerMonth = null;
            expect(dto).toEqual({ storageBytes: null, maxUsers: null, emailsPerMonth: null });
        });
    });

    describe("GetTenantPlanResponseDto", () => {
        it("should represent a tenant plan result", () => {
            const dto = new GetTenantPlanResponseDto();
            dto.id = "plan-id";
            dto.code = "free";
            dto.name = "Free Plan";
            dto.storageBytes = 1073741824;
            dto.maxUsers = 10;
            dto.emailsPerMonth = 1000;
            dto.isDefault = true;
            dto.createdAt = new Date("2025-01-01T00:00:00.000Z");
            dto.updatedAt = new Date("2025-01-01T00:00:00.000Z");
            expect(dto).toEqual({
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
        });

        it("should represent a tenant plan with unlimited limits", () => {
            const dto = new GetTenantPlanResponseDto();
            dto.id = "plan-id";
            dto.code = "free";
            dto.name = "Free Plan";
            dto.storageBytes = null;
            dto.maxUsers = null;
            dto.emailsPerMonth = null;
            dto.isDefault = true;
            dto.createdAt = new Date("2025-01-01T00:00:00.000Z");
            dto.updatedAt = new Date("2025-01-01T00:00:00.000Z");
            expect(dto).toEqual({
                id: "plan-id",
                code: "free",
                name: "Free Plan",
                storageBytes: null,
                maxUsers: null,
                emailsPerMonth: null,
                isDefault: true,
                createdAt: new Date("2025-01-01T00:00:00.000Z"),
                updatedAt: new Date("2025-01-01T00:00:00.000Z"),
            });
        });
    });
});
