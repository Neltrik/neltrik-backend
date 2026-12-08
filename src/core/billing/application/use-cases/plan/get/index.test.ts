import { Plan } from "../../../../domain/entities";
import { PlanNotFoundError } from "../../../../domain/errors";
import { PlanRepositorySpy } from "../../../../test-doubles";
import { GetPlanUseCase } from "./index";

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

describe("GetPlanUseCase", () => {
    const makeSut = () => {
        const planRepository = new PlanRepositorySpy();
        const useCase = new GetPlanUseCase(planRepository);
        return { useCase, planRepository };
    };

    it("should return a plan successfully when it exists", async () => {
        const { useCase, planRepository } = makeSut();
        const mockPlan = makePlan();
        planRepository.get.mockResolvedValue(mockPlan);
        const result = await useCase.execute(makeInput());
        expect(planRepository.get).toHaveBeenCalledTimes(1);
        expect(planRepository.get).toHaveBeenCalledWith("plan-id");
        expect(result).toBe(mockPlan);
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
