import { type PaginationInput } from "@/shared/pagination";

export interface ListTenantSubscriptionsInput extends PaginationInput {
    tenantId: string;
}
