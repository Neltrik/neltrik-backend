import { type PaginationInput } from "@/shared/pagination";
import { type ResourceStatus } from "@/types/index";

export interface TenantSubscriptionProps {
    id: string;
    tenantId: string;
    planId: string;
    status: ResourceStatus;
    activatedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface ListByTenantIdInput extends PaginationInput {
    tenantId: string;
}
