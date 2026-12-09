import { type PlanCode } from "../../../../../domain/types";

export interface CreatePlanInput {
    code: PlanCode;
    name: string;
    storageBytes?: number | undefined;
    maxUsers?: number | undefined;
    emailsPerMonth?: number | undefined;
}
