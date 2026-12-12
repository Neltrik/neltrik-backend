import type {
    CreateTenantSubscriptionResultDto,
    GetActiveTenantSubscriptionResponseDto,
    GetTenantPlanResponseDto,
} from "./result.dto";

export abstract class TenantSubscriptionApi {
    public abstract create(input: CreateTenantSubscriptionResultDto): Promise<string>;
    public abstract delete(id: string): Promise<void>;
    public abstract getActive(id: string): Promise<GetActiveTenantSubscriptionResponseDto>;
    public abstract get(tenantId: string): Promise<GetTenantPlanResponseDto>;
}
