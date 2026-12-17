import { z } from "zod";

export const suspendOrganizationUserParamsSchema = z.object({
    id: z.uuid(),
});

export const reactivateOrganizationUserParamsSchema = z.object({
    id: z.uuid(),
});
