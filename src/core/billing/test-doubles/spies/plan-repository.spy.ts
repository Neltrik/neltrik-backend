import { type PaginationInput } from "@/shared/pagination";

import { type Plan, type TenantSubscription } from "../../domain/entities";
import { PlanRepository, TenantSubscriptionRepository } from "../../domain/interfaces";
import { type ListByTenantIdInput } from "../../domain/types";

export class PlanRepositorySpy extends PlanRepository {
    public create = jest.fn<Promise<void>, [Plan]>();
    public update = jest.fn<Promise<void>, [Plan]>();
    public get = jest.fn<Promise<Plan | null>, [string]>();
    public list = jest.fn<Promise<Plan[]>, [PaginationInput]>();
    public existsByCode = jest.fn<Promise<boolean>, [string]>();
    public findByCode = jest.fn<Promise<Plan | null>, [string]>();
    public findDefault = jest.fn<Promise<Plan | null>, [void]>();
}

export class TenantSubscriptionRepositorySpy extends TenantSubscriptionRepository {
    public create = jest.fn<Promise<TenantSubscription>, [TenantSubscription]>();
    public update = jest.fn<Promise<void>, [TenantSubscription]>();
    public get = jest.fn<Promise<TenantSubscription | null>, [string]>();
    public findByTenantId = jest.fn<Promise<TenantSubscription | null>, [string]>();
    public findActiveByTenantId = jest.fn<Promise<TenantSubscription | null>, [string]>();
    public listByTenantId = jest.fn<Promise<TenantSubscription[]>, [ListByTenantIdInput]>();
    public delete = jest.fn<Promise<void>, [string]>();
}
