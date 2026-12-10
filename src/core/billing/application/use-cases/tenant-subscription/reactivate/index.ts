import { Injectable } from "@nestjs/common";

import { TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import { TenantSubscriptionRepository } from "../../../../domain/interfaces";
import type { ReactivateTenantSubscriptionOutput } from "./output";

@Injectable()
export class ReactivateTenantSubscriptionUseCase {
    constructor(private readonly tenantSubscriptionRepository: TenantSubscriptionRepository) {}

    public async execute(id: string): Promise<ReactivateTenantSubscriptionOutput> {
        const subscription = await this.tenantSubscriptionRepository.get(id);
        if (!subscription) {
            throw new TenantSubscriptionNotFoundError();
        }
        subscription.reactivate();
        await this.tenantSubscriptionRepository.update(subscription);
        return { id: subscription.id };
    }
}
