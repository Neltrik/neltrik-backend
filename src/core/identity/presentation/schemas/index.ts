import { z } from "zod";

export const suspendUserParamsSchema = z.object({
    id: z.uuid(),
});

export const reactivateUserParamsSchema = z.object({
    id: z.uuid(),
});
