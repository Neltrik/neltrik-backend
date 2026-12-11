import { Injectable } from "@nestjs/common";

import { PlanNotFoundError, TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import { PlanRepository, TenantSubscriptionRepository } from "../../../../domain/interfaces";
import type { GetTenantPlanOutput } from "./output";

@Injectable()
export class GetTenantPlanOhsUseCase {
    constructor(
        private readonly planRepository: PlanRepository,
        private readonly tenantSubscriptionRepository: TenantSubscriptionRepository,
    ) {}

    public async execute(tenantId: string): Promise<GetTenantPlanOutput> {
        const subscription = await this.tenantSubscriptionRepository.findActiveByTenantId(tenantId);
        if (!subscription) {
            throw new TenantSubscriptionNotFoundError();
        }
        const plan = await this.planRepository.get(subscription.planId);
        if (!plan) {
            throw new PlanNotFoundError();
        }
        return {
            id: plan.id,
            code: plan.code,
            name: plan.name,
            storageBytes: plan.storageBytes,
            maxUsers: plan.maxUsers,
            emailsPerMonth: plan.emailsPerMonth,
            isDefault: plan.isDefault,
            createdAt: plan.createdAt,
            updatedAt: plan.updatedAt,
        };
    }
}
