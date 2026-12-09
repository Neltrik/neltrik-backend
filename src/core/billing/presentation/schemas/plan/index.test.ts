import { PLAN_CODE } from "../../../domain/types";
import { createPlanSchema, listPlansQuerySchema, planIdParamsSchema, updatePlanSchema } from "./";

const validId = "550e8400-e29b-41d4-a716-446655440000";

describe("createPlanSchema", () => {
    it("should validate a correct plan", () => {
        expect(
            createPlanSchema.safeParse({
                code: PLAN_CODE.FREE,
                name: "Free Plan",
                storageBytes: 1024,
                maxUsers: 5,
                emailsPerMonth: 100,
            }).success,
        ).toBe(true);
    });

    it("should accept minimum and maximum valid name lengths", () => {
        expect(createPlanSchema.safeParse({ code: PLAN_CODE.FREE, name: "A" }).success).toBe(true);
        expect(createPlanSchema.safeParse({ code: PLAN_CODE.PRO, name: "A".repeat(100) }).success).toBe(true);
    });

    it("should accept optional fields", () => {
        expect(createPlanSchema.safeParse({ code: PLAN_CODE.FREE, name: "Free Plan" }).success).toBe(true);
    });

    it("should accept nullable optional fields", () => {
        expect(
            createPlanSchema.safeParse({
                code: PLAN_CODE.FREE,
                name: "Free Plan",
                storageBytes: null,
                maxUsers: null,
                emailsPerMonth: null,
            }).success,
        ).toBe(true);
    });

    it.each(["", "A".repeat(101)])("should reject an invalid name length", (name) => {
        expect(createPlanSchema.safeParse({ code: PLAN_CODE.FREE, name }).success).toBe(false);
    });

    it("should reject a missing code", () => {
        expect(createPlanSchema.safeParse({ name: "Free Plan" }).success).toBe(false);
    });

    it("should reject an invalid code", () => {
        expect(createPlanSchema.safeParse({ code: "INVALID", name: "Free Plan" }).success).toBe(false);
    });

    it("should reject a missing name", () => {
        expect(createPlanSchema.safeParse({ code: PLAN_CODE.FREE }).success).toBe(false);
    });

    it.each([
        { storageBytes: -1 },
        { storageBytes: 1.5 },
        { maxUsers: 0 },
        { maxUsers: -1 },
        { maxUsers: 1.5 },
        { emailsPerMonth: -1 },
        { emailsPerMonth: 1.5 },
    ])("should reject invalid numeric values: %o", (field) => {
        expect(createPlanSchema.safeParse({ code: PLAN_CODE.FREE, name: "Free Plan", ...field }).success).toBe(false);
    });

    it("should reject non-string code and name values", () => {
        expect(createPlanSchema.safeParse({ code: 123, name: "Free Plan" }).success).toBe(false);
        expect(createPlanSchema.safeParse({ code: PLAN_CODE.FREE, name: 123 }).success).toBe(false);
    });

    it("should reject non-integer numeric values", () => {
        expect(
            createPlanSchema.safeParse({ code: PLAN_CODE.FREE, name: "Free Plan", storageBytes: "1024" }).success,
        ).toBe(false);

        expect(createPlanSchema.safeParse({ code: PLAN_CODE.FREE, name: "Free Plan", maxUsers: "5" }).success).toBe(
            false,
        );

        expect(
            createPlanSchema.safeParse({ code: PLAN_CODE.FREE, name: "Free Plan", emailsPerMonth: "100" }).success,
        ).toBe(false);
    });
});

describe("planIdParamsSchema", () => {
    it("should validate a correct id", () => {
        expect(planIdParamsSchema.safeParse({ id: validId }).success).toBe(true);
    });

    it.each(["invalid", "", "123", "550e8400-e29b-41d4-a716"])("should reject an invalid id: %s", (id) => {
        expect(planIdParamsSchema.safeParse({ id }).success).toBe(false);
    });

    it("should reject a missing id", () => {
        expect(planIdParamsSchema.safeParse({}).success).toBe(false);
    });

    it("should reject a non-string id", () => {
        expect(planIdParamsSchema.safeParse({ id: 123 }).success).toBe(false);
    });
});

describe("listPlansQuerySchema", () => {
    it("should accept an empty query and coerce limit to a number", () => {
        expect(listPlansQuerySchema.safeParse({}).success).toBe(true);
        expect(listPlansQuerySchema.safeParse({ limit: "10" }).success).toBe(true);
    });

    it.each([0, -1, 101, 1.5, "invalid"])("should reject limit %s", (limit) => {
        expect(listPlansQuerySchema.safeParse({ limit }).success).toBe(false);
    });
});

describe("updatePlanSchema", () => {
    it("should validate a correct plan update", () => {
        expect(
            updatePlanSchema.safeParse({
                code: PLAN_CODE.PRO,
                name: "Updated Plan",
                storageBytes: 2048,
                maxUsers: 10,
                emailsPerMonth: 500,
                isDefault: true,
            }).success,
        ).toBe(true);
    });

    it("should accept an empty object", () => {
        expect(updatePlanSchema.safeParse({}).success).toBe(true);
    });

    it("should accept updating only the code", () => {
        expect(updatePlanSchema.safeParse({ code: PLAN_CODE.PRO }).success).toBe(true);
    });

    it("should accept updating only the name", () => {
        expect(updatePlanSchema.safeParse({ name: "Updated Plan" }).success).toBe(true);
    });

    it("should accept updating only numeric fields", () => {
        expect(updatePlanSchema.safeParse({ storageBytes: 2048 }).success).toBe(true);
        expect(updatePlanSchema.safeParse({ maxUsers: 10 }).success).toBe(true);
        expect(updatePlanSchema.safeParse({ emailsPerMonth: 500 }).success).toBe(true);
    });

    it("should accept nullable numeric fields", () => {
        expect(updatePlanSchema.safeParse({ storageBytes: null, maxUsers: null, emailsPerMonth: null }).success).toBe(
            true,
        );
    });

    it("should accept updating only isDefault", () => {
        expect(updatePlanSchema.safeParse({ isDefault: true }).success).toBe(true);
        expect(updatePlanSchema.safeParse({ isDefault: false }).success).toBe(true);
    });

    it("should reject invalid codes", () => {
        expect(updatePlanSchema.safeParse({ code: "INVALID" }).success).toBe(false);
    });

    it.each(["", "A".repeat(101)])("should reject an invalid name length: %s", (name) => {
        expect(updatePlanSchema.safeParse({ name }).success).toBe(false);
    });

    it.each([
        { storageBytes: -1 },
        { storageBytes: 1.5 },
        { maxUsers: 0 },
        { maxUsers: -1 },
        { maxUsers: 1.5 },
        { emailsPerMonth: -1 },
        { emailsPerMonth: 1.5 },
    ])("should reject invalid numeric values: %o", (field) => {
        expect(updatePlanSchema.safeParse(field).success).toBe(false);
    });

    it("should reject non-string name values", () => {
        expect(updatePlanSchema.safeParse({ name: 123 }).success).toBe(false);
    });

    it("should reject non-integer numeric values", () => {
        expect(updatePlanSchema.safeParse({ storageBytes: "1024" }).success).toBe(false);
        expect(updatePlanSchema.safeParse({ maxUsers: "5" }).success).toBe(false);
        expect(updatePlanSchema.safeParse({ emailsPerMonth: "100" }).success).toBe(false);
    });

    it("should reject non-boolean isDefault values", () => {
        expect(updatePlanSchema.safeParse({ isDefault: "true" }).success).toBe(false);
        expect(updatePlanSchema.safeParse({ isDefault: 1 }).success).toBe(false);
    });
});
