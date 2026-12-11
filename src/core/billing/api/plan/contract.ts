import type { GetPlanLimitsResponseDto, GetTenantPlanResponseDto } from "./result.dto";

export abstract class PlanApi {
    public abstract getPlanLimits(id: string): Promise<GetPlanLimitsResponseDto>;
    public abstract get(tenantId: string): Promise<GetTenantPlanResponseDto>;
}
