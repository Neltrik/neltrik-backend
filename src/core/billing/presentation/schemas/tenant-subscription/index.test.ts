import {
    changeTenantSubscriptionPlanSchema,
    createTenantSubscriptionSchema,
    listTenantSubscriptionsQuerySchema,
    tenantSubscriptionIdParamsSchema,
} from "./";

const validId = "550e8400-e29b-41d4-a716-446655440000";
const anotherValidId = "550e8400-e29b-41d4-a716-446655440001";

describe("createTenantSubscriptionSchema", () => {
    it("should validate a correct tenant subscription", () => {
        expect(createTenantSubscriptionSchema.safeParse({ tenantId: validId, planId: anotherValidId }).success).toBe(
            true,
        );
    });

    it("should reject an invalid tenant ID", () => {
        expect(createTenantSubscriptionSchema.safeParse({ tenantId: "invalid", planId: anotherValidId }).success).toBe(
            false,
        );
    });

    it("should reject an invalid plan ID", () => {
        expect(createTenantSubscriptionSchema.safeParse({ tenantId: validId, planId: "invalid" }).success).toBe(false);
    });

    it.each(["", "invalid", "123", "550e8400-e29b-41d4-a716"])("should reject an invalid tenant ID: %s", (tenantId) => {
        expect(createTenantSubscriptionSchema.safeParse({ tenantId, planId: anotherValidId }).success).toBe(false);
    });

    it.each(["", "invalid", "123", "550e8400-e29b-41d4-a716"])("should reject an invalid plan ID: %s", (planId) => {
        expect(createTenantSubscriptionSchema.safeParse({ tenantId: validId, planId }).success).toBe(false);
    });

    it("should reject a missing tenant ID", () => {
        expect(createTenantSubscriptionSchema.safeParse({ planId: anotherValidId }).success).toBe(false);
    });

    it("should reject a missing plan ID", () => {
        expect(createTenantSubscriptionSchema.safeParse({ tenantId: validId }).success).toBe(false);
    });

    it("should reject missing tenant ID and plan ID", () => {
        expect(createTenantSubscriptionSchema.safeParse({}).success).toBe(false);
    });

    it("should reject non-string tenant ID and plan ID values", () => {
        expect(createTenantSubscriptionSchema.safeParse({ tenantId: 123, planId: anotherValidId }).success).toBe(false);
        expect(createTenantSubscriptionSchema.safeParse({ tenantId: validId, planId: 123 }).success).toBe(false);
    });
});

describe("tenantSubscriptionIdParamsSchema", () => {
    it("should validate a correct ID", () => {
        expect(tenantSubscriptionIdParamsSchema.safeParse({ id: validId }).success).toBe(true);
    });

    it.each(["invalid", "", "123", "550e8400-e29b-41d4-a716"])("should reject an invalid ID: %s", (id) => {
        expect(tenantSubscriptionIdParamsSchema.safeParse({ id }).success).toBe(false);
    });

    it("should reject a missing ID", () => {
        expect(tenantSubscriptionIdParamsSchema.safeParse({}).success).toBe(false);
    });

    it("should reject a non-string ID", () => {
        expect(tenantSubscriptionIdParamsSchema.safeParse({ id: 123 }).success).toBe(false);
    });

    it("should reject a null ID", () => {
        expect(tenantSubscriptionIdParamsSchema.safeParse({ id: null }).success).toBe(false);
    });
});

describe("listTenantSubscriptionsQuerySchema", () => {
    it("should validate a correct query", () => {
        expect(listTenantSubscriptionsQuerySchema.safeParse({ tenantId: validId, limit: 20 }).success).toBe(true);
    });

    it("should accept a query without pagination parameters", () => {
        expect(listTenantSubscriptionsQuerySchema.safeParse({ tenantId: validId }).success).toBe(true);
    });

    it("should coerce limit to a number", () => {
        const result = listTenantSubscriptionsQuerySchema.safeParse({ tenantId: validId, limit: "10" });
        expect(result.success).toBe(true);
        if (result.success) {
            expect(result.data.limit).toBe(10);
        }
    });

    it("should reject an invalid tenant ID", () => {
        expect(listTenantSubscriptionsQuerySchema.safeParse({ tenantId: "invalid" }).success).toBe(false);
    });

    it("should reject a missing tenant ID", () => {
        expect(listTenantSubscriptionsQuerySchema.safeParse({}).success).toBe(false);
    });

    it("should reject a non-string tenant ID", () => {
        expect(listTenantSubscriptionsQuerySchema.safeParse({ tenantId: 123 }).success).toBe(false);
    });

    it.each([0, -1, 101, 1.5, "invalid"])("should reject an invalid limit: %s", (limit) => {
        expect(listTenantSubscriptionsQuerySchema.safeParse({ tenantId: validId, limit }).success).toBe(false);
    });

    it("should reject an invalid cursor type", () => {
        expect(listTenantSubscriptionsQuerySchema.safeParse({ tenantId: validId, cursor: 123 }).success).toBe(false);
    });
});

describe("changeTenantSubscriptionPlanSchema", () => {
    it("should validate a correct plan change", () => {
        expect(changeTenantSubscriptionPlanSchema.safeParse({ planId: validId }).success).toBe(true);
    });

    it.each(["invalid", "", "123", "550e8400-e29b-41d4-a716"])("should reject an invalid plan ID: %s", (planId) => {
        expect(changeTenantSubscriptionPlanSchema.safeParse({ planId }).success).toBe(false);
    });

    it("should reject a missing plan ID", () => {
        expect(changeTenantSubscriptionPlanSchema.safeParse({}).success).toBe(false);
    });

    it("should reject a non-string plan ID", () => {
        expect(changeTenantSubscriptionPlanSchema.safeParse({ planId: 123 }).success).toBe(false);
    });

    it("should reject a null plan ID", () => {
        expect(changeTenantSubscriptionPlanSchema.safeParse({ planId: null }).success).toBe(false);
    });
});
