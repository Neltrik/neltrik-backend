import { Injectable } from "@nestjs/common";

import { PlanNotFoundError, TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import { PlanRepository, TenantSubscriptionRepository } from "../../../../domain/interfaces";
import type { ChangeTenantSubscriptionPlanInput } from "./input";
import type { ChangeTenantSubscriptionPlanOutput } from "./output";

@Injectable()
export class ChangeTenantSubscriptionPlanUseCase {
    constructor(
        private readonly planRepository: PlanRepository,
        private readonly tenantSubscriptionRepository: TenantSubscriptionRepository,
    ) {}

    public async execute(input: ChangeTenantSubscriptionPlanInput): Promise<ChangeTenantSubscriptionPlanOutput> {
        const subscription = await this.tenantSubscriptionRepository.findActiveByTenantId(input.tenantId);
        if (!subscription) {
            throw new TenantSubscriptionNotFoundError();
        }
        const plan = await this.planRepository.get(input.planId);
        if (!plan) {
            throw new PlanNotFoundError();
        }
        subscription.changePlan(input.planId);
        await this.tenantSubscriptionRepository.update(subscription);
        return { id: subscription.id };
    }
}
