import { RESOURCE_STATUS, type ResourceStatus } from "@/types/index";

import {
    InvalidTenantSubscriptionPlanIdError,
    InvalidTenantSubscriptionTenantIdError,
    TenantSubscriptionAlreadyActiveError,
    TenantSubscriptionAlreadySuspendedError,
} from "../../errors";
import { type TenantSubscriptionProps } from "../../types";

export class TenantSubscription {
    private props: TenantSubscriptionProps;

    private constructor(props: TenantSubscriptionProps) {
        this.ensureTenantIdIsValid(props.tenantId);
        this.ensurePlanIdIsValid(props.planId);
        this.props = props;
    }

    public static create(
        props: Omit<TenantSubscriptionProps, "status" | "activatedAt" | "updatedAt">,
    ): TenantSubscription {
        return new TenantSubscription({
            ...props,
            status: RESOURCE_STATUS.ACTIVE,
            activatedAt: props.createdAt,
            updatedAt: props.createdAt,
        });
    }

    public static restore(props: TenantSubscriptionProps): TenantSubscription {
        return new TenantSubscription(props);
    }

    public suspend(): void {
        if (this.props.status === RESOURCE_STATUS.SUSPENDED) {
            throw new TenantSubscriptionAlreadySuspendedError();
        }
        this.props.status = RESOURCE_STATUS.SUSPENDED;
        this.props.updatedAt = new Date();
    }

    public reactivate(): void {
        if (this.props.status === RESOURCE_STATUS.ACTIVE) {
            throw new TenantSubscriptionAlreadyActiveError();
        }
        this.props.status = RESOURCE_STATUS.ACTIVE;
        this.props.updatedAt = new Date();
    }

    public changePlan(planId: string): void {
        this.ensurePlanIdIsValid(planId);
        this.props.planId = planId;
        this.props.activatedAt = new Date();
        this.props.updatedAt = new Date();
    }

    private ensureTenantIdIsValid(tenantId: string): void {
        if (!tenantId || tenantId.trim().length === 0) {
            throw new InvalidTenantSubscriptionTenantIdError();
        }
    }

    private ensurePlanIdIsValid(planId: string): void {
        if (!planId || planId.trim().length === 0) {
            throw new InvalidTenantSubscriptionPlanIdError();
        }
    }

    public get id(): string {
        return this.props.id;
    }

    public get tenantId(): string {
        return this.props.tenantId;
    }

    public get planId(): string {
        return this.props.planId;
    }

    public get status(): ResourceStatus {
        return this.props.status;
    }

    public get activatedAt(): Date {
        return this.props.activatedAt;
    }

    public get createdAt(): Date {
        return this.props.createdAt;
    }

    public get updatedAt(): Date {
        return this.props.updatedAt;
    }
}
