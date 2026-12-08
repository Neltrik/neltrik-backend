import type { PaginationInput } from "@/shared/pagination";

import { Plan } from "../../../../domain/entities";
import { PlanRepositorySpy } from "../../../../test-doubles";
import { ListPlansUseCase } from "./index";

const makeInput = (): PaginationInput => ({ limit: 20 });

const makePlan = (id = "plan-id"): Plan =>
    Plan.create({
        id,
        code: "free",
        name: "Free Plan",
        storageBytes: 1073741824,
        maxUsers: 10,
        emailsPerMonth: 1000,
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
        updatedAt: new Date("2025-01-01T00:00:00.000Z"),
    });

describe("ListPlansUseCase", () => {
    const makeSut = () => {
        const planRepository = new PlanRepositorySpy();
        const useCase = new ListPlansUseCase(planRepository);
        return { useCase, planRepository };
    };

    it("should return a list of plans successfully", async () => {
        const { useCase, planRepository } = makeSut();
        const input = makeInput();
        const mockPlans = [makePlan()];
        planRepository.list.mockResolvedValue(mockPlans);
        const result = await useCase.execute(input);
        expect(planRepository.list).toHaveBeenCalledTimes(1);
        expect(planRepository.list).toHaveBeenCalledWith({ limit: input.limit, cursor: input.cursor });
        expect(result).toEqual({ plans: mockPlans, meta: { nextCursor: null, hasMore: false } });
    });

    it("should return an empty list when no plans are found", async () => {
        const { useCase, planRepository } = makeSut();
        const input = makeInput();
        planRepository.list.mockResolvedValue([]);
        const result = await useCase.execute(input);
        expect(planRepository.list).toHaveBeenCalledTimes(1);
        expect(planRepository.list).toHaveBeenCalledWith({ limit: input.limit, cursor: input.cursor });
        expect(result).toEqual({ plans: [], meta: { nextCursor: null, hasMore: false } });
    });

    it("should return the first page and next cursor when there are more plans than the limit", async () => {
        const { useCase, planRepository } = makeSut();
        const input: PaginationInput = { limit: 2 };
        const mockPlans = [makePlan("plan-1"), makePlan("plan-2"), makePlan("plan-3")];
        planRepository.list.mockResolvedValue(mockPlans);
        const result = await useCase.execute(input);
        expect(planRepository.list).toHaveBeenCalledTimes(1);
        expect(planRepository.list).toHaveBeenCalledWith({ limit: input.limit, cursor: input.cursor });
        expect(result).toEqual({ plans: [mockPlans[0], mockPlans[1]], meta: { nextCursor: "plan-2", hasMore: true } });
    });

    it("should pass the cursor to the repository when provided", async () => {
        const { useCase, planRepository } = makeSut();
        const input: PaginationInput = { limit: 20, cursor: "plan-1" };
        const mockPlans = [makePlan("plan-2")];
        planRepository.list.mockResolvedValue(mockPlans);
        const result = await useCase.execute(input);
        expect(planRepository.list).toHaveBeenCalledTimes(1);
        expect(planRepository.list).toHaveBeenCalledWith({ limit: input.limit, cursor: input.cursor });
        expect(result).toEqual({ plans: mockPlans, meta: { nextCursor: null, hasMore: false } });
    });

    it("should propagate repository errors when listing plans", async () => {
        const { useCase, planRepository } = makeSut();
        const error = new Error("Database error");
        planRepository.list.mockRejectedValue(error);
        await expect(useCase.execute(makeInput())).rejects.toThrow("Database error");
        expect(planRepository.list).toHaveBeenCalledTimes(1);
    });
});
