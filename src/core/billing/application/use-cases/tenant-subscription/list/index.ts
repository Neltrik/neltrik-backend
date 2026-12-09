import { Injectable } from "@nestjs/common";

import { paginate } from "@/shared/pagination";

import { TenantSubscriptionRepository } from "../../../../domain/interfaces";
import type { ListTenantSubscriptionsInput } from "./input";
import type { ListTenantSubscriptionsOutput } from "./output";

@Injectable()
export class ListTenantSubscriptionsUseCase {
    constructor(private readonly tenantSubscriptionRepository: TenantSubscriptionRepository) {}

    public async execute(input: ListTenantSubscriptionsInput): Promise<ListTenantSubscriptionsOutput> {
        const subscriptions = await this.tenantSubscriptionRepository.listByTenantId({
            tenantId: input.tenantId,
            cursor: input.cursor,
            limit: input.limit,
        });
        const { items, meta } = paginate({
            items: subscriptions,
            limit: input.limit,
            getId: (subscription) => subscription.id,
        });
        return { subscriptions: items, meta };
    }
}
