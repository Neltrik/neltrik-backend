import type { CreateTenantSubscriptionResultDto, GetActiveTenantSubscriptionResponseDto } from "./result.dto";

export abstract class TenantSubscriptionApi {
    public abstract create(input: CreateTenantSubscriptionResultDto): Promise<void>;
    public abstract getActive(id: string): Promise<GetActiveTenantSubscriptionResponseDto>;
}
