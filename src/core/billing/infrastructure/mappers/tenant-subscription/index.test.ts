import type { TenantSubscription as PrismaTenantSubscription } from "@prisma/client";

import { RESOURCE_STATUS } from "@/types/index";

import { TenantSubscription } from "../../../domain/entities";
import type { TenantSubscriptionProps } from "../../../domain/types";
import { TenantSubscriptionMapper } from "./index";

const createProps = (): TenantSubscriptionProps => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return {
        id: "tenant-subscription-id",
        tenantId: "tenant-id",
        planId: "plan-id",
        status: RESOURCE_STATUS.ACTIVE,
        activatedAt: createdAt,
        createdAt,
        updatedAt: createdAt,
    };
};

describe("TenantSubscriptionMapper", () => {
    it("should map a domain tenant subscription to persistence", () => {
        const subscription = TenantSubscription.restore(createProps());
        const persistence = TenantSubscriptionMapper.toPersistence(subscription);
        expect(persistence).toEqual({
            id: subscription.id,
            tenantId: subscription.tenantId,
            planId: subscription.planId,
            status: subscription.status,
            activatedAt: subscription.activatedAt,
            createdAt: subscription.createdAt,
            updatedAt: subscription.updatedAt,
        });
    });

    it("should map a persistence tenant subscription to domain", () => {
        const props = createProps();
        const persistence: PrismaTenantSubscription = { ...props };
        const subscription = TenantSubscriptionMapper.toDomain(persistence);
        expect(subscription).toBeInstanceOf(TenantSubscription);
        expect(subscription.id).toBe(persistence.id);
        expect(subscription.tenantId).toBe(persistence.tenantId);
        expect(subscription.planId).toBe(persistence.planId);
        expect(subscription.status).toBe(persistence.status);
        expect(subscription.activatedAt).toEqual(persistence.activatedAt);
        expect(subscription.createdAt).toEqual(persistence.createdAt);
        expect(subscription.updatedAt).toEqual(persistence.updatedAt);
    });

    it("should preserve ACTIVE status when mapping to persistence", () => {
        const subscription = TenantSubscription.restore({ ...createProps(), status: RESOURCE_STATUS.ACTIVE });
        const persistence = TenantSubscriptionMapper.toPersistence(subscription);
        expect(persistence.status).toBe(RESOURCE_STATUS.ACTIVE);
    });

    it("should preserve SUSPENDED status when mapping to persistence", () => {
        const subscription = TenantSubscription.restore({ ...createProps(), status: RESOURCE_STATUS.SUSPENDED });
        const persistence = TenantSubscriptionMapper.toPersistence(subscription);
        expect(persistence.status).toBe(RESOURCE_STATUS.SUSPENDED);
    });

    it("should preserve ACTIVE status when mapping to domain", () => {
        const persistence: PrismaTenantSubscription = { ...createProps(), status: RESOURCE_STATUS.ACTIVE };
        const subscription = TenantSubscriptionMapper.toDomain(persistence);
        expect(subscription.status).toBe(RESOURCE_STATUS.ACTIVE);
    });

    it("should preserve SUSPENDED status when mapping to domain", () => {
        const persistence: PrismaTenantSubscription = { ...createProps(), status: RESOURCE_STATUS.SUSPENDED };
        const subscription = TenantSubscriptionMapper.toDomain(persistence);
        expect(subscription.status).toBe(RESOURCE_STATUS.SUSPENDED);
    });
});
