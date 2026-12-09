import { z } from "zod";

import { paginationQuerySchema } from "@/shared/pagination";

import { PLAN_CODE } from "../../../domain/types";

const planCodeEnum = z.enum([PLAN_CODE.FREE, PLAN_CODE.PRO, PLAN_CODE.ENTERPRISE]);

export const createPlanSchema = z.object({
    code: planCodeEnum,
    name: z.string().min(1, "Name is required").max(100, "Name must be at most 100 characters"),
    storageBytes: z.number().int().nonnegative("Storage bytes must be non-negative").nullable().optional(),
    maxUsers: z.number().int().min(1, "Max users must be at least 1").nullable().optional(),
    emailsPerMonth: z.number().int().nonnegative("Emails per month must be non-negative").nullable().optional(),
});

export const planIdParamsSchema = z.object({
    id: z.uuid(),
});

export const listPlansQuerySchema = paginationQuerySchema;

export const updatePlanSchema = z.object({
    code: planCodeEnum.optional(),
    name: z.string().min(1, "Name is required").max(100, "Name must be at most 100 characters").optional(),
    storageBytes: z.number().int().nonnegative("Storage bytes must be non-negative").nullable().optional(),
    maxUsers: z.number().int().min(1, "Max users must be at least 1").nullable().optional(),
    emailsPerMonth: z.number().int().nonnegative("Emails per month must be non-negative").nullable().optional(),
    isDefault: z.boolean().optional(),
});
