import type { PlanCode } from "../../../../../domain/types";

export interface UpdatePlanInput {
    id: string;
    code?: PlanCode | undefined;
    name?: string | undefined;
    storageBytes?: number | undefined;
    maxUsers?: number | undefined;
    emailsPerMonth?: number | undefined;
    isDefault?: boolean | undefined;
}
