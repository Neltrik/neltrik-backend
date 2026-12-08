import { Plan } from "../../../../domain/entities";
import { PlanNotFoundError } from "../../../../domain/errors";
import { PlanRepositorySpy } from "../../../../test-doubles";
import { GetPlanLimitsOhsUseCase } from "./index";

const makeInput = (): string => "plan-id";
const makePlan = (): Plan =>
    Plan.create({
        id: "plan-id",
        code: "free",
        name: "Free Plan",
        storageBytes: 1073741824,
        maxUsers: 10,
        emailsPerMonth: 1000,
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
        updatedAt: new Date("2025-01-01T00:00:00.000Z"),
    });

describe("GetPlanLimitsOhsUseCase", () => {
    const makeSut = () => {
        const planRepository = new PlanRepositorySpy();
        const useCase = new GetPlanLimitsOhsUseCase(planRepository);
        return { useCase, planRepository };
    };

    it("should return plan limits successfully when the plan exists", async () => {
        const { useCase, planRepository } = makeSut();
        const mockPlan = makePlan();
        planRepository.get.mockResolvedValue(mockPlan);
        const result = await useCase.execute(makeInput());
        expect(planRepository.get).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledWith("plan-id");
        expect(result).toEqual({
            storageBytes: mockPlan.storageBytes,
            maxUsers: mockPlan.maxUsers,
            emailsPerMonth: mockPlan.emailsPerMonth,
        });
    });

    it("should return null limits when the plan has unlimited limits", async () => {
        const { useCase, planRepository } = makeSut();
        const mockPlan = Plan.restore({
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
        planRepository.get.mockResolvedValue(mockPlan);
        const result = await useCase.execute(makeInput());
        expect(planRepository.get).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledWith("plan-id");
        expect(result).toEqual({ storageBytes: null, maxUsers: null, emailsPerMonth: null });
    });

    it("should throw PlanNotFoundError when the plan does not exist", async () => {
        const { useCase, planRepository } = makeSut();
        planRepository.get.mockResolvedValue(null);
        await expect(useCase.execute(makeInput())).rejects.toThrow(PlanNotFoundError);
        expect(planRepository.get).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledWith("plan-id");
    });

    it("should propagate repository errors when finding plan", async () => {
        const { useCase, planRepository } = makeSut();
        planRepository.get.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Database error");
        expect(planRepository.get).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledWith("plan-id");
    });
});
