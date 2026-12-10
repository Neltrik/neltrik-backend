import { type ResourceStatus } from "@/types/index";

export interface GetActiveTenantSubscriptionOutput {
    id: string;
    tenantId: string;
    planId: string;
    status: ResourceStatus;
    activatedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
