import { getCandidateParamsSchema, updateCandidateBodySchema } from "./";

describe("getCandidateParamsSchema", () => {
    it("should accept a valid UUID", () => {
        const result = getCandidateParamsSchema.safeParse({
            id: "550e8400-e29b-41d4-a716-446655440000",
        });
        expect(result.success).toBe(true);
    });

    it("should reject when id is not provided", () => {
        const result = getCandidateParamsSchema.safeParse({});
        expect(result.success).toBe(false);
    });

    it("should reject when id is not a valid UUID", () => {
        const result = getCandidateParamsSchema.safeParse({ id: "invalid-id" });
        expect(result.success).toBe(false);
    });
});

describe("updateCandidateBodySchema", () => {
    it("should accept a valid body with all fields", () => {
        const result = updateCandidateBodySchema.safeParse({
            name: "John Doe",
            phone: "3001234567",
            cvFileId: "550e8400-e29b-41d4-a716-446655440000",
        });
        expect(result.success).toBe(true);
    });

    it("should accept an empty body", () => {
        const result = updateCandidateBodySchema.safeParse({});
        expect(result.success).toBe(true);
    });

    it("should accept when optional fields are omitted", () => {
        const result = updateCandidateBodySchema.safeParse({ name: "John Doe" });
        expect(result.success).toBe(true);
    });

    it("should accept null phone and cvFileId", () => {
        const result = updateCandidateBodySchema.safeParse({
            phone: null,
            cvFileId: null,
        });
        expect(result.success).toBe(true);
    });

    it("should accept optional fields with undefined values", () => {
        const result = updateCandidateBodySchema.safeParse({
            name: undefined,
            phone: undefined,
            cvFileId: undefined,
        });
        expect(result.success).toBe(true);
    });

    it("should reject when name is not a string", () => {
        const result = updateCandidateBodySchema.safeParse({ name: 123 });
        expect(result.success).toBe(false);
    });

    it("should reject when phone is not a string or null", () => {
        const result = updateCandidateBodySchema.safeParse({ phone: 123 });
        expect(result.success).toBe(false);
    });

    it("should reject when cvFileId is not a valid UUID or null", () => {
        const result = updateCandidateBodySchema.safeParse({ cvFileId: "invalid-id" });
        expect(result.success).toBe(false);
    });
});
