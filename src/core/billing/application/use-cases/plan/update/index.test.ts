import { Plan } from "../../../../domain/entities";
import { PlanCodeAlreadyExistsError, PlanNotFoundError } from "../../../../domain/errors";
import type { PlanCode } from "../../../../domain/types";
import { PlanRepositorySpy } from "../../../../test-doubles";
import { UpdatePlanUseCase } from "./index";
import type { UpdatePlanInput } from "./input";

describe("UpdatePlanUseCase", () => {
    const makeSut = () => {
        const planRepository = new PlanRepositorySpy();
        const updatePlanUseCase = new UpdatePlanUseCase(planRepository);
        return { updatePlanUseCase, planRepository };
    };

    const makeInput = (): UpdatePlanInput => ({
        id: "plan-id",
        code: "pro",
        name: "Updated Plan",
        storageBytes: 2048,
        maxUsers: 20,
        emailsPerMonth: 5000,
        isDefault: false,
    });

    const makePlan = (): Plan =>
        Plan.create({
            id: "plan-id",
            code: "free",
            name: "Free Plan",
            storageBytes: 1024,
            maxUsers: 10,
            emailsPerMonth: 1000,
            createdAt: new Date("2025-01-01T00:00:00.000Z"),
            updatedAt: new Date("2025-01-01T00:00:00.000Z"),
        });

    describe("execute", () => {
        it("should update the plan and return its id", async () => {
            const { updatePlanUseCase, planRepository } = makeSut();
            const input = makeInput();
            const plan = makePlan();
            planRepository.get.mockResolvedValue(plan);
            planRepository.existsByCode.mockResolvedValue(false);

            const result = await updatePlanUseCase.execute(input);

            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(planRepository.get).toHaveBeenCalledWith(input.id);
            expect(planRepository.existsByCode).toHaveBeenCalledTimes(1);
            expect(planRepository.existsByCode).toHaveBeenCalledWith(input.code);
            expect(planRepository.update).toHaveBeenCalledTimes(1);
            expect(planRepository.update).toHaveBeenCalledWith(plan);
            expect(plan.code).toBe(input.code);
            expect(plan.name).toBe(input.name);
            expect(result).toEqual({ id: plan.id });
        });

        it("should update only the plan name when code is not provided", async () => {
            const { updatePlanUseCase, planRepository } = makeSut();
            const input = {
                id: "plan-id",
                name: "Updated Plan",
            };
            const plan = makePlan();
            planRepository.get.mockResolvedValue(plan);

            const result = await updatePlanUseCase.execute(input);

            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(planRepository.get).toHaveBeenCalledWith(input.id);
            expect(planRepository.existsByCode).not.toHaveBeenCalled();
            expect(planRepository.update).toHaveBeenCalledTimes(1);
            expect(planRepository.update).toHaveBeenCalledWith(plan);
            expect(plan.name).toBe(input.name);
            expect(plan.code).toBe("free");
            expect(result).toEqual({ id: plan.id });
        });

        it("should update only the plan code when other fields are not provided", async () => {
            const { updatePlanUseCase, planRepository } = makeSut();
            const input: UpdatePlanInput = {
                id: "plan-id",
                code: "pro",
            };
            const plan = makePlan();
            planRepository.get.mockResolvedValue(plan);
            planRepository.existsByCode.mockResolvedValue(false);

            const result = await updatePlanUseCase.execute(input);

            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(planRepository.get).toHaveBeenCalledWith(input.id);
            expect(planRepository.existsByCode).toHaveBeenCalledTimes(1);
            expect(planRepository.existsByCode).toHaveBeenCalledWith(input.code);
            expect(planRepository.update).toHaveBeenCalledTimes(1);
            expect(planRepository.update).toHaveBeenCalledWith(plan);
            expect(plan.code).toBe(input.code);
            expect(plan.name).toBe("Free Plan");
            expect(result).toEqual({ id: plan.id });
        });

        it("should update the plan without checking for an existing code when the code is unchanged", async () => {
            const { updatePlanUseCase, planRepository } = makeSut();
            const plan = makePlan();
            const input: UpdatePlanInput = {
                id: "plan-id",
                code: plan.code as PlanCode,
            };
            planRepository.get.mockResolvedValue(plan);
            const result = await updatePlanUseCase.execute(input);
            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(planRepository.get).toHaveBeenCalledWith(input.id);
            expect(planRepository.existsByCode).not.toHaveBeenCalled();
            expect(planRepository.update).toHaveBeenCalledTimes(1);
            expect(planRepository.update).toHaveBeenCalledWith(plan);
            expect(result).toEqual({ id: plan.id });
        });

        it("should update all plan properties", async () => {
            const { updatePlanUseCase, planRepository } = makeSut();
            const input = makeInput();
            const plan = makePlan();
            planRepository.get.mockResolvedValue(plan);
            planRepository.existsByCode.mockResolvedValue(false);

            await updatePlanUseCase.execute(input);

            expect(plan.code).toBe(input.code);
            expect(plan.name).toBe(input.name);
            expect(plan.storageBytes).toBe(input.storageBytes);
            expect(plan.maxUsers).toBe(input.maxUsers);
            expect(plan.emailsPerMonth).toBe(input.emailsPerMonth);
            expect(plan.isDefault).toBe(input.isDefault);
            expect(planRepository.update).toHaveBeenCalledTimes(1);
            expect(planRepository.update).toHaveBeenCalledWith(plan);
        });

        it("should throw PlanNotFoundError when the plan does not exist", async () => {
            const { updatePlanUseCase, planRepository } = makeSut();
            const input = makeInput();
            planRepository.get.mockResolvedValue(null);

            await expect(updatePlanUseCase.execute(input)).rejects.toThrow(PlanNotFoundError);

            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(planRepository.get).toHaveBeenCalledWith(input.id);
            expect(planRepository.existsByCode).not.toHaveBeenCalled();
            expect(planRepository.update).not.toHaveBeenCalled();
        });

        it("should throw PlanCodeAlreadyExistsError when the code already exists", async () => {
            const { updatePlanUseCase, planRepository } = makeSut();
            const input = makeInput();
            const plan = makePlan();
            planRepository.get.mockResolvedValue(plan);
            planRepository.existsByCode.mockResolvedValue(true);

            await expect(updatePlanUseCase.execute(input)).rejects.toThrow(PlanCodeAlreadyExistsError);

            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(planRepository.get).toHaveBeenCalledWith(input.id);
            expect(planRepository.existsByCode).toHaveBeenCalledTimes(1);
            expect(planRepository.existsByCode).toHaveBeenCalledWith(input.code);
            expect(planRepository.update).not.toHaveBeenCalled();
        });

        it("should propagate errors when searching for the plan", async () => {
            const { updatePlanUseCase, planRepository } = makeSut();
            const input = makeInput();
            planRepository.get.mockRejectedValue(new Error("Failed to find plan"));

            await expect(updatePlanUseCase.execute(input)).rejects.toThrow("Failed to find plan");

            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(planRepository.get).toHaveBeenCalledWith(input.id);
            expect(planRepository.existsByCode).not.toHaveBeenCalled();
            expect(planRepository.update).not.toHaveBeenCalled();
        });

        it("should propagate errors when searching for an existing code", async () => {
            const { updatePlanUseCase, planRepository } = makeSut();
            const input = makeInput();
            planRepository.get.mockResolvedValue(makePlan());
            planRepository.existsByCode.mockRejectedValue(new Error("Failed to find plan by code"));

            await expect(updatePlanUseCase.execute(input)).rejects.toThrow("Failed to find plan by code");

            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(planRepository.existsByCode).toHaveBeenCalledTimes(1);
            expect(planRepository.existsByCode).toHaveBeenCalledWith(input.code);
            expect(planRepository.update).not.toHaveBeenCalled();
        });

        it("should propagate errors when updating the plan", async () => {
            const { updatePlanUseCase, planRepository } = makeSut();
            const input = makeInput();
            const plan = makePlan();
            planRepository.get.mockResolvedValue(plan);
            planRepository.existsByCode.mockResolvedValue(false);
            planRepository.update.mockRejectedValue(new Error("Failed to update plan"));

            await expect(updatePlanUseCase.execute(input)).rejects.toThrow("Failed to update plan");

            expect(planRepository.get).toHaveBeenCalledTimes(1);
            expect(planRepository.existsByCode).toHaveBeenCalledTimes(1);
            expect(planRepository.existsByCode).toHaveBeenCalledWith(input.code);
            expect(planRepository.update).toHaveBeenCalledTimes(1);
            expect(planRepository.update).toHaveBeenCalledWith(plan);
        });
    });
});
