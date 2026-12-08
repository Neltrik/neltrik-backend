import { type PlanCode } from "../../../../../domain/types";

export interface CreatePlanInput {
    code: PlanCode;
    name: string;
    storageBytes?: number | null;
    maxUsers?: number | null;
    emailsPerMonth?: number | null;
}
