import { GetPlanLimitsOhsUseCaseSpy } from "../../test-doubles";
import { PlanApiImpl } from "./impl";
import type { GetPlanLimitsResponseDto } from "./result.dto";

describe("PlanApiImpl", () => {
    const makeSut = () => {
        const getPlanLimitsOhsUseCase = new GetPlanLimitsOhsUseCaseSpy();
        const planApi = new PlanApiImpl(getPlanLimitsOhsUseCase);
        return { planApi, getPlanLimitsOhsUseCase };
    };

    describe("getPlanLimits", () => {
        it("should return plan limits successfully", async () => {
            const { planApi, getPlanLimitsOhsUseCase } = makeSut();
            const planLimits: GetPlanLimitsResponseDto = {
                storageBytes: 1073741824,
                maxUsers: 10,
                emailsPerMonth: 1000,
            };
            getPlanLimitsOhsUseCase.execute.mockResolvedValue(planLimits);
            await expect(planApi.getPlanLimits("plan-id")).resolves.toBe(planLimits);
            expect(getPlanLimitsOhsUseCase.execute).toHaveBeenCalledWith("plan-id");
        });

        it("should return null limits when the plan has unlimited limits", async () => {
            const { planApi, getPlanLimitsOhsUseCase } = makeSut();
            const planLimits: GetPlanLimitsResponseDto = { storageBytes: null, maxUsers: null, emailsPerMonth: null };
            getPlanLimitsOhsUseCase.execute.mockResolvedValue(planLimits);
            await expect(planApi.getPlanLimits("plan-id")).resolves.toEqual(planLimits);
        });

        it("should propagate plan limits retrieval errors", async () => {
            const { planApi, getPlanLimitsOhsUseCase } = makeSut();
            getPlanLimitsOhsUseCase.execute.mockRejectedValue(new Error("Plan not found"));
            await expect(planApi.getPlanLimits("plan-id")).rejects.toThrow("Plan not found");
            expect(getPlanLimitsOhsUseCase.execute).toHaveBeenCalledWith("plan-id");
        });
    });
});
