import { Injectable } from "@nestjs/common";

import { TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import { TenantSubscriptionRepository } from "../../../../domain/interfaces";
import type { GetTenantSubscriptionOutput } from "./output";

@Injectable()
export class GetTenantSubscriptionUseCase {
    constructor(private readonly tenantSubscriptionRepository: TenantSubscriptionRepository) {}

    public async execute(id: string): Promise<GetTenantSubscriptionOutput> {
        const subscription = await this.tenantSubscriptionRepository.get(id);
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
