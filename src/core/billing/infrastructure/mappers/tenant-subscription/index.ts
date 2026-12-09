import type { TenantSubscription as PrismaTenantSubscription } from "@prisma/client";

import { TenantSubscription } from "../../../domain/entities";

export class TenantSubscriptionMapper {
    public static toPersistence(subscription: TenantSubscription): PrismaTenantSubscription {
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

    public static toDomain(prismaSubscription: PrismaTenantSubscription): TenantSubscription {
        return TenantSubscription.restore({
            id: prismaSubscription.id,
            tenantId: prismaSubscription.tenantId,
            planId: prismaSubscription.planId,
            status: prismaSubscription.status,
            activatedAt: prismaSubscription.activatedAt,
            createdAt: prismaSubscription.createdAt,
            updatedAt: prismaSubscription.updatedAt,
        });
    }
}
