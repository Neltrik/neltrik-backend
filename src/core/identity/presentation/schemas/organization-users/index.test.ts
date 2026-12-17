import { reactivateOrganizationUserParamsSchema, suspendOrganizationUserParamsSchema } from "./";

describe("suspendOrganizationUserParamsSchema", () => {
    it("should accept a valid UUID", () => {
        const result = suspendOrganizationUserParamsSchema.safeParse({
            id: "550e8400-e29b-41d4-a716-446655440000",
        });
        expect(result.success).toBe(true);
    });

    it("should reject when id is not provided", () => {
        const result = suspendOrganizationUserParamsSchema.safeParse({});
        expect(result.success).toBe(false);
    });

    it("should reject when id is not a valid UUID", () => {
        const result = suspendOrganizationUserParamsSchema.safeParse({
            id: "invalid-id",
        });
        expect(result.success).toBe(false);
    });
});

describe("reactivateOrganizationUserParamsSchema", () => {
    it("should accept a valid UUID", () => {
        const result = reactivateOrganizationUserParamsSchema.safeParse({
            id: "550e8400-e29b-41d4-a716-446655440000",
        });
        expect(result.success).toBe(true);
    });

    it("should reject when id is not provided", () => {
        const result = reactivateOrganizationUserParamsSchema.safeParse({});
        expect(result.success).toBe(false);
    });

    it("should reject when id is not a valid UUID", () => {
        const result = reactivateOrganizationUserParamsSchema.safeParse({
            id: "invalid-id",
        });
        expect(result.success).toBe(false);
    });
});
