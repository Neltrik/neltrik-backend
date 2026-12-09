import { RESOURCE_STATUS } from "@/types/index";

import {
    InvalidTenantSubscriptionPlanIdError,
    InvalidTenantSubscriptionTenantIdError,
    TenantSubscriptionAlreadyActiveError,
    TenantSubscriptionAlreadySuspendedError,
} from "../../errors";
import type { TenantSubscriptionProps } from "../../types";
import { TenantSubscription } from "./index";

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

describe("TenantSubscription", () => {
    it("should create a tenant subscription", () => {
        const props = createProps();
        const { status: _status, activatedAt: _activatedAt, ...restProps } = props;
        const subscription = TenantSubscription.create(restProps);
        expect(subscription.id).toBe(props.id);
        expect(subscription.tenantId).toBe(props.tenantId);
        expect(subscription.planId).toBe(props.planId);
        expect(subscription.status).toBe(RESOURCE_STATUS.ACTIVE);
        expect(subscription.activatedAt).toBe(props.createdAt);
        expect(subscription.createdAt).toBe(props.createdAt);
        expect(subscription.updatedAt).toBe(props.updatedAt);
    });

    it("should restore a tenant subscription", () => {
        const props = createProps();
        const subscription = TenantSubscription.restore(props);
        expect(subscription.id).toBe(props.id);
        expect(subscription.tenantId).toBe(props.tenantId);
        expect(subscription.planId).toBe(props.planId);
        expect(subscription.status).toBe(props.status);
        expect(subscription.activatedAt).toBe(props.activatedAt);
        expect(subscription.createdAt).toBe(props.createdAt);
        expect(subscription.updatedAt).toBe(props.updatedAt);
    });
});

describe("Validations", () => {
    it("should throw InvalidTenantSubscriptionTenantIdError when tenant ID is invalid", () => {
        const props = createProps();
        expect(() => TenantSubscription.restore({ ...props, tenantId: "" })).toThrow(
            InvalidTenantSubscriptionTenantIdError,
        );
        expect(() => TenantSubscription.restore({ ...props, tenantId: "   " })).toThrow(
            InvalidTenantSubscriptionTenantIdError,
        );
    });

    it("should throw InvalidTenantSubscriptionPlanIdError when plan ID is invalid", () => {
        const props = createProps();
        expect(() => TenantSubscription.restore({ ...props, planId: "" })).toThrow(
            InvalidTenantSubscriptionPlanIdError,
        );
        expect(() => TenantSubscription.restore({ ...props, planId: "   " })).toThrow(
            InvalidTenantSubscriptionPlanIdError,
        );
    });

    it("should validate tenant ID when creating a subscription", () => {
        const props = createProps();
        const { status: _status, activatedAt: _activatedAt, ...restProps } = props;
        expect(() => TenantSubscription.create({ ...restProps, tenantId: "" })).toThrow(
            InvalidTenantSubscriptionTenantIdError,
        );
        expect(() => TenantSubscription.create({ ...restProps, tenantId: "   " })).toThrow(
            InvalidTenantSubscriptionTenantIdError,
        );
    });

    it("should validate plan ID when creating a subscription", () => {
        const props = createProps();
        const { status: _status, activatedAt: _activatedAt, ...restProps } = props;
        expect(() => TenantSubscription.create({ ...restProps, planId: "" })).toThrow(
            InvalidTenantSubscriptionPlanIdError,
        );
        expect(() => TenantSubscription.create({ ...restProps, planId: "   " })).toThrow(
            InvalidTenantSubscriptionPlanIdError,
        );
    });
});

describe("Mutations & State Transitions", () => {
    it("should suspend an active subscription", () => {
        const subscription = TenantSubscription.restore(createProps());
        const previousUpdatedAt = subscription.updatedAt;
        subscription.suspend();
        expect(subscription.status).toBe(RESOURCE_STATUS.SUSPENDED);
        expect(subscription.updatedAt.getTime()).toBeGreaterThanOrEqual(previousUpdatedAt.getTime());
    });

    it("should throw TenantSubscriptionAlreadySuspendedError when suspending an already suspended subscription", () => {
        const subscription = TenantSubscription.restore({ ...createProps(), status: RESOURCE_STATUS.SUSPENDED });
        expect(() => subscription.suspend()).toThrow(TenantSubscriptionAlreadySuspendedError);
    });

    it("should reactivate a suspended subscription", () => {
        const subscription = TenantSubscription.restore({ ...createProps(), status: RESOURCE_STATUS.SUSPENDED });
        const previousUpdatedAt = subscription.updatedAt;
        subscription.reactivate();
        expect(subscription.status).toBe(RESOURCE_STATUS.ACTIVE);
        expect(subscription.updatedAt.getTime()).toBeGreaterThanOrEqual(previousUpdatedAt.getTime());
    });

    it("should throw TenantSubscriptionAlreadyActiveError when reactivating an already active subscription", () => {
        const subscription = TenantSubscription.restore(createProps());
        expect(() => subscription.reactivate()).toThrow(TenantSubscriptionAlreadyActiveError);
    });

    it("should change the subscription plan", () => {
        const subscription = TenantSubscription.restore(createProps());
        const previousActivatedAt = subscription.activatedAt;
        const previousUpdatedAt = subscription.updatedAt;
        subscription.changePlan("new-plan-id");
        expect(subscription.planId).toBe("new-plan-id");
        expect(subscription.activatedAt.getTime()).toBeGreaterThanOrEqual(previousActivatedAt.getTime());
        expect(subscription.updatedAt.getTime()).toBeGreaterThanOrEqual(previousUpdatedAt.getTime());
    });

    it("should throw InvalidTenantSubscriptionPlanIdError when changing to an invalid plan ID", () => {
        const subscription = TenantSubscription.restore(createProps());
        const previousPlanId = subscription.planId;
        const previousActivatedAt = subscription.activatedAt;
        const previousUpdatedAt = subscription.updatedAt;
        expect(() => subscription.changePlan("")).toThrow(InvalidTenantSubscriptionPlanIdError);
        expect(() => subscription.changePlan("   ")).toThrow(InvalidTenantSubscriptionPlanIdError);
        expect(subscription.planId).toBe(previousPlanId);
        expect(subscription.activatedAt).toBe(previousActivatedAt);
        expect(subscription.updatedAt).toBe(previousUpdatedAt);
    });
});
