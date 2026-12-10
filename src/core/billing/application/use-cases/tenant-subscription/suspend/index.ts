import { Injectable } from "@nestjs/common";

import { TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import { TenantSubscriptionRepository } from "../../../../domain/interfaces";
import type { SuspendTenantSubscriptionOutput } from "./output";

@Injectable()
export class SuspendTenantSubscriptionUseCase {
    constructor(private readonly tenantSubscriptionRepository: TenantSubscriptionRepository) {}

    public async execute(tenantId: string): Promise<SuspendTenantSubscriptionOutput> {
        const subscription = await this.tenantSubscriptionRepository.findActiveByTenantId(tenantId);
        if (!subscription) {
            throw new TenantSubscriptionNotFoundError();
        }
        subscription.suspend();
        await this.tenantSubscriptionRepository.update(subscription);
        return { id: subscription.id };
    }
}
