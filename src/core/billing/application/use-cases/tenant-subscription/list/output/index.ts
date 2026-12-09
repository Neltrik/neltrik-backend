import type { PaginationResult } from "@/shared/pagination";

import type { TenantSubscription } from "../../../../../domain/entities";

export interface ListTenantSubscriptionsOutput {
    subscriptions: TenantSubscription[];
    meta: PaginationResult;
}
