import { Injectable } from "@nestjs/common";

import { TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import { TenantSubscriptionRepository } from "../../../../domain/interfaces";
import type { GetActiveTenantSubscriptionOutput } from "./output";

@Injectable()
export class GetActiveTenantSubscriptionOhsUseCase {
    constructor(private readonly tenantSubscriptionRepository: TenantSubscriptionRepository) {}

    public async execute(tenantId: string): Promise<GetActiveTenantSubscriptionOutput> {
        const subscription = await this.tenantSubscriptionRepository.findActiveByTenantId(tenantId);
        if (!subscription) {
            throw new TenantSubscriptionNotFoundError();
        }
        return {
            id: subscription.id,
            tenantId: subscription.tenantId,
            planId: subscription.planId,
            status: subscription.status,
            activatedAt: subscription.activatedAt,
            createdAt: subscription.createdAt,
            updatedAt: subscription.updatedAt,
        };
    }
}
