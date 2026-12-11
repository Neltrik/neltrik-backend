import { Injectable } from "@nestjs/common";

import { createOrGet, PrismaService } from "@/prisma/index";
import { withPaginationArgs } from "@/shared/pagination";

import { TenantSubscription } from "../../../domain/entities";
import { TenantSubscriptionRepository } from "../../../domain/interfaces";
import { ListByTenantIdInput } from "../../../domain/types";
import { TenantSubscriptionMapper } from "../../mappers";

@Injectable()
export class PrismaTenantSubscriptionRepository extends TenantSubscriptionRepository {
    constructor(private readonly prisma: PrismaService) {
        super();
    }

    public async create(subscription: TenantSubscription): Promise<TenantSubscription> {
        return createOrGet(
            () =>
                this.prisma.tenantClient.tenantSubscription.create({
                    data: TenantSubscriptionMapper.toPersistence(subscription),
                }),
            () => this.findActiveByTenantId(subscription.tenantId),
            (persistence) => TenantSubscriptionMapper.toDomain(persistence),
        );
    }

    public async update(subscription: TenantSubscription): Promise<void> {
        await this.prisma.tenantClient.tenantSubscription.update({
            where: { id: subscription.id },
            data: TenantSubscriptionMapper.toPersistence(subscription),
        });
    }

    public async get(id: string): Promise<TenantSubscription | null> {
        const subscription = await this.prisma.tenantClient.tenantSubscription.findUnique({ where: { id } });
        if (!subscription) {
            return null;
        }
        return TenantSubscriptionMapper.toDomain(subscription);
    }

    public async findByTenantId(tenantId: string): Promise<TenantSubscription | null> {
        const subscription = await this.prisma.tenantClient.tenantSubscription.findFirst({
            where: { tenantId },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        });
        if (!subscription) {
            return null;
        }
        return TenantSubscriptionMapper.toDomain(subscription);
    }

    public async findActiveByTenantId(tenantId: string): Promise<TenantSubscription | null> {
        const subscription = await this.prisma.tenantClient.tenantSubscription.findFirst({
            where: { tenantId, status: "ACTIVE" },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        });
        if (!subscription) {
            return null;
        }
        return TenantSubscriptionMapper.toDomain(subscription);
    }

    public async listByTenantId(params: ListByTenantIdInput): Promise<TenantSubscription[]> {
        const subscriptions = await this.prisma.tenantClient.tenantSubscription.findMany({
            where: { tenantId: params.tenantId },
            orderBy: [{ activatedAt: "desc" }, { id: "desc" }],
            ...withPaginationArgs({ cursor: params.cursor, limit: params.limit }),
        });
        return subscriptions.map((subscription) => TenantSubscriptionMapper.toDomain(subscription));
    }

    public async delete(id: string): Promise<void> {
        await this.prisma.tenantClient.tenantSubscription.delete({
            where: { id },
        });
    }
}
