import { Injectable } from "@nestjs/common";

import { paginate, type PaginationInput } from "@/shared/pagination";

import { PlanRepository } from "../../../../domain/interfaces";
import type { ListPlansOutput } from "./output";

@Injectable()
export class ListPlansUseCase {
    constructor(private readonly planRepository: PlanRepository) {}

    public async execute(input: PaginationInput): Promise<ListPlansOutput> {
        const plans = await this.planRepository.list({ limit: input.limit, cursor: input.cursor });
        const { items, meta } = paginate({
            items: plans,
            limit: input.limit,
            getId: (plan) => plan.id,
        });
        return { plans: items, meta };
    }
}
