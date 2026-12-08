import { Injectable } from "@nestjs/common";

import { PlanNotFoundError } from "../../../../domain/errors";
import { PlanRepository } from "../../../../domain/interfaces";
import type { GetPlanLimitsOutput } from "./output";

@Injectable()
export class GetPlanLimitsOhsUseCase {
    constructor(private readonly planRepository: PlanRepository) {}

    public async execute(id: string): Promise<GetPlanLimitsOutput> {
        const plan = await this.planRepository.get(id);
        if (!plan) {
            throw new PlanNotFoundError();
        }
        return {
            storageBytes: plan.storageBytes,
            maxUsers: plan.maxUsers,
            emailsPerMonth: plan.emailsPerMonth,
        };
    }
}
