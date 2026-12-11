import { type TenantSubscription } from "../../entities";
import { type ListByTenantIdInput } from "../../types";

export abstract class TenantSubscriptionRepository {
    abstract create(subscription: TenantSubscription): Promise<TenantSubscription>;
    abstract update(subscription: TenantSubscription): Promise<void>;
    abstract get(id: string): Promise<TenantSubscription | null>;
    abstract findByTenantId(tenantId: string): Promise<TenantSubscription | null>;
    abstract findActiveByTenantId(tenantId: string): Promise<TenantSubscription | null>;
    abstract listByTenantId(params: ListByTenantIdInput): Promise<TenantSubscription[]>;
    abstract delete(id: string): Promise<void>;
}
