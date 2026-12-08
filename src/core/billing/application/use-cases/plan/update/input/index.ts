import type { PlanCode } from "../../../../../domain/types";

export interface UpdatePlanInput {
    id: string;
    code?: PlanCode;
    name?: string;
    storageBytes?: number | undefined;
    maxUsers?: number | undefined;
    emailsPerMonth?: number | undefined;
    isDefault?: boolean | undefined;
}
