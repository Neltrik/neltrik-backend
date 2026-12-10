import { Injectable } from "@nestjs/common";

import { TenantApi } from "@/core/tenant/api";
import { IdGenerator } from "@/shared/id-generator";

import { TenantSubscription } from "../../../../domain/entities";
import { PlanNotFoundError, TenantSubscriptionAlreadyActiveError } from "../../../../domain/errors";
import { PlanRepository, TenantSubscriptionRepository } from "../../../../domain/interfaces";
import { CreateTenantSubscriptionInput } from "./input";
import { CreateTenantSubscriptionOutput } from "./output";

@Injectable()
export class CreateTenantSubscriptionUseCase {
    constructor(
        private readonly tenantApi: TenantApi,
        private readonly idGenerator: IdGenerator,
        private readonly planRepository: PlanRepository,
        private readonly tenantSubscriptionRepository: TenantSubscriptionRepository,
    ) {}

    public async execute(input: CreateTenantSubscriptionInput): Promise<CreateTenantSubscriptionOutput> {
        const plan = await this.planRepository.get(input.planId);
        if (!plan) {
            throw new PlanNotFoundError();
        }
        await this.tenantApi.validate(input.tenantId);
        const existing = await this.tenantSubscriptionRepository.findActiveByTenantId(input.tenantId);
        if (existing) {
            throw new TenantSubscriptionAlreadyActiveError();
        }
        const now = new Date();
        const subscription = TenantSubscription.create({
            id: this.idGenerator.generate(),
            tenantId: input.tenantId,
            planId: input.planId,
            createdAt: now,
            updatedAt: now,
        });
        const created = await this.tenantSubscriptionRepository.create(subscription);
        return { id: created.id };
    }
}
