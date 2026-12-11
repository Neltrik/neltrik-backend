import { Injectable } from "@nestjs/common";

import { IdGenerator } from "@/shared/id-generator";

import { TenantSubscription } from "../../../../domain/entities";
import { PlanNotFoundError, TenantSubscriptionAlreadyActiveError } from "../../../../domain/errors";
import { PlanRepository, TenantSubscriptionRepository } from "../../../../domain/interfaces";
import { CreateTenantSubscriptionOhsInput } from "./input";
import { CreateTenantSubscriptionOhsOutput } from "./output";

@Injectable()
export class CreateTenantSubscriptionOhsUseCase {
    constructor(
        private readonly idGenerator: IdGenerator,
        private readonly planRepository: PlanRepository,
        private readonly tenantSubscriptionRepository: TenantSubscriptionRepository,
    ) {}

    public async execute(input: CreateTenantSubscriptionOhsInput): Promise<CreateTenantSubscriptionOhsOutput> {
        const plan = await this.planRepository.get(input.planId);
        if (!plan) {
            throw new PlanNotFoundError();
        }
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
