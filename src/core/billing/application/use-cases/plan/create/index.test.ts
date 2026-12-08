import type { IdGenerator } from "@/shared/id-generator";

import { PlanCodeAlreadyExistsError } from "../../../../domain/errors";
import { PlanRepositorySpy } from "../../../../test-doubles";
import { CreatePlanUseCase } from "./index";
import type { CreatePlanInput } from "./input";

describe("CreatePlanUseCase", () => {
    const makeSut = () => {
        const generateMock = jest.fn().mockReturnValue("plan-id");
        const idGenerator = { generate: generateMock } satisfies IdGenerator;
        const planRepository = new PlanRepositorySpy();
        const createPlanUseCase = new CreatePlanUseCase(idGenerator, planRepository);
        return { createPlanUseCase, idGenerator, planRepository };
    };
    const makeInput = (): CreatePlanInput => ({
        code: "free",
        name: "Basic Plan",
        storageBytes: 1024,
        maxUsers: 5,
        emailsPerMonth: 1000,
    });

    describe("execute", () => {
        it("should create the plan and return its id", async () => {
            const { createPlanUseCase, idGenerator, planRepository } = makeSut();
            const input = makeInput();
            idGenerator.generate.mockReturnValue("plan-id");
            planRepository.existsByCode.mockResolvedValue(false);
            await expect(createPlanUseCase.execute(input)).resolves.toEqual({ id: "plan-id" });
            expect(planRepository.existsByCode).toHaveBeenCalledTimes(1);
            expect(planRepository.existsByCode).toHaveBeenCalledWith(input.code);
            expect(idGenerator.generate).toHaveBeenCalledTimes(1);
            expect(planRepository.create).toHaveBeenCalledTimes(1);
            const createdPlan = planRepository.create.mock.calls[0]?.[0];
            expect(createdPlan).toBeDefined();
            if (!createdPlan) {
                throw new Error("Plan was not created");
            }
            expect(createdPlan.id).toBe("plan-id");
            expect(createdPlan.code).toBe(input.code);
            expect(createdPlan.name).toBe(input.name);
            expect(createdPlan.storageBytes).toBe(input.storageBytes);
            expect(createdPlan.maxUsers).toBe(input.maxUsers);
            expect(createdPlan.emailsPerMonth).toBe(input.emailsPerMonth);
            expect(createdPlan.createdAt).toBeInstanceOf(Date);
            expect(createdPlan.updatedAt).toBeInstanceOf(Date);
            expect(createdPlan.updatedAt).toEqual(createdPlan.createdAt);
        });

        it("should set optional fields to null when they are not provided", async () => {
            const { createPlanUseCase, planRepository } = makeSut();
            const input: CreatePlanInput = { code: "free", name: "Basic Plan" };
            planRepository.existsByCode.mockResolvedValue(false);
            await createPlanUseCase.execute(input);
            expect(planRepository.create).toHaveBeenCalledTimes(1);
            const createdPlan = planRepository.create.mock.calls[0]?.[0];
            expect(createdPlan).toBeDefined();
            if (!createdPlan) {
                throw new Error("Plan was not created");
            }
            expect(createdPlan.storageBytes).toBeNull();
            expect(createdPlan.maxUsers).toBeNull();
            expect(createdPlan.emailsPerMonth).toBeNull();
        });

        it("should throw PlanCodeAlreadyExistsError when the code already exists", async () => {
            const { createPlanUseCase, idGenerator, planRepository } = makeSut();
            const input = makeInput();
            planRepository.existsByCode.mockResolvedValue(true);
            await expect(createPlanUseCase.execute(input)).rejects.toThrow(PlanCodeAlreadyExistsError);
            expect(planRepository.existsByCode).toHaveBeenCalledTimes(1);
            expect(planRepository.existsByCode).toHaveBeenCalledWith(input.code);
            expect(idGenerator.generate).not.toHaveBeenCalled();
            expect(planRepository.create).not.toHaveBeenCalled();
        });

        it("should propagate errors when checking if the code already exists", async () => {
            const { createPlanUseCase, idGenerator, planRepository } = makeSut();
            const input = makeInput();
            planRepository.existsByCode.mockRejectedValue(new Error("Failed to check plan code"));
            await expect(createPlanUseCase.execute(input)).rejects.toThrow("Failed to check plan code");
            expect(planRepository.existsByCode).toHaveBeenCalledTimes(1);
            expect(planRepository.existsByCode).toHaveBeenCalledWith(input.code);
            expect(idGenerator.generate).not.toHaveBeenCalled();
            expect(planRepository.create).not.toHaveBeenCalled();
        });

        it("should propagate errors when creating the plan", async () => {
            const { createPlanUseCase, idGenerator, planRepository } = makeSut();
            const input = makeInput();
            planRepository.existsByCode.mockResolvedValue(false);
            planRepository.create.mockRejectedValue(new Error("Failed to create plan"));
            await expect(createPlanUseCase.execute(input)).rejects.toThrow("Failed to create plan");
            expect(planRepository.existsByCode).toHaveBeenCalledTimes(1);
            expect(idGenerator.generate).toHaveBeenCalledTimes(1);
            expect(planRepository.create).toHaveBeenCalledTimes(1);
        });
    });
});
