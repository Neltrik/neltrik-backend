import { Injectable } from "@nestjs/common";

import { type Plan } from "../../../../domain/entities";
import { PlanNotFoundError } from "../../../../domain/errors";
import { PlanRepository } from "../../../../domain/interfaces";

@Injectable()
export class GetPlanUseCase {
    constructor(private readonly planRepository: PlanRepository) {}

    public async execute(id: string): Promise<Plan> {
        const plan = await this.planRepository.get(id);
        if (!plan) {
            throw new PlanNotFoundError();
        }
        return plan;
    }
}
