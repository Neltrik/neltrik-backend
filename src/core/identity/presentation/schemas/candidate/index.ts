import { z } from "zod";

export const getCandidateParamsSchema = z.object({
    id: z.uuid(),
});

export const updateCandidateParamsSchema = z.object({
    id: z.uuid(),
});

export const updateCandidateBodySchema = z.object({
    name: z.string().optional(),
    phone: z.string().nullable().optional(),
    cvFileId: z.uuid().nullable().optional(),
});
