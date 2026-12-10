import { z } from "zod";

import { paginationQuerySchema } from "@/shared/pagination";

export const createTenantSubscriptionSchema = z.object({
    tenantId: z.uuid("Tenant ID must be a valid UUID"),
    planId: z.uuid("Plan ID must be a valid UUID"),
});

export const tenantSubscriptionIdParamsSchema = z.object({
    id: z.uuid("ID must be a valid UUID"),
});

export const listTenantSubscriptionsQuerySchema = paginationQuerySchema.extend({
    tenantId: z.uuid("Tenant ID must be a valid UUID"),
});

export const changeTenantSubscriptionPlanSchema = z.object({
    planId: z.uuid("Plan ID must be a valid UUID"),
});
