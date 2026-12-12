import type { GetPlanLimitsResponseDto } from "./result.dto";

export abstract class PlanApi {
    public abstract getPlanLimits(id: string): Promise<GetPlanLimitsResponseDto>;
}
