import { Injectable } from "@nestjs/common";

import { Plan } from "../../../../domain/entities";
import { PlanCodeAlreadyExistsError, PlanNotFoundError } from "../../../../domain/errors";
import { PlanRepository } from "../../../../domain/interfaces";
import { UpdatePlanInput } from "./input";
import { UpdatePlanOutput } from "./output";

@Injectable()
export class UpdatePlanUseCase {
    constructor(private readonly planRepository: PlanRepository) {}

    public async execute(input: UpdatePlanInput): Promise<UpdatePlanOutput> {
        const plan = await this.planRepository.get(input.id);
        if (!plan) {
            throw new PlanNotFoundError();
        }
        if (input.code !== undefined) {
            await this.ensureCodeIsAvailable(plan, input.code);
        }
        plan.update({
            code: input.code,
            name: input.name,
            storageBytes: input.storageBytes,
            maxUsers: input.maxUsers,
            emailsPerMonth: input.emailsPerMonth,
            isDefault: input.isDefault,
        });
        await this.planRepository.update(plan);
        return { id: plan.id };
    }

    private async ensureCodeIsAvailable(plan: Plan, code: string): Promise<void> {
        if (code === plan.code) {
            return;
        }
        const existing = await this.planRepository.existsByCode(code);
        if (existing) {
            throw new PlanCodeAlreadyExistsError();
        }
    }
}
