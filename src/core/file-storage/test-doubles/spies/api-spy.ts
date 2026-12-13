import {
    type CreateTenantSubscriptionResultDto,
    type GetActiveTenantSubscriptionResponseDto,
    type GetTenantPlanResponseDto,
    TenantSubscriptionApi,
} from "@/core/billing/api";

export class TenantSubscriptionApiSpy extends TenantSubscriptionApi {
    public create = jest.fn<Promise<string>, [CreateTenantSubscriptionResultDto]>();
    public delete = jest.fn<Promise<void>, [string]>();
    public getActive = jest.fn<Promise<GetActiveTenantSubscriptionResponseDto>, [string]>();
    public get = jest.fn<Promise<GetTenantPlanResponseDto>, [string]>();
}
