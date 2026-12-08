import { Injectable } from "@nestjs/common";

import { IdGenerator } from "@/shared/id-generator";

import { Plan } from "../../../../domain/entities";
import { PlanCodeAlreadyExistsError } from "../../../../domain/errors";
import { PlanRepository } from "../../../../domain/interfaces";
import { CreatePlanInput } from "./input";
import { CreatePlanOutput } from "./output";

@Injectable()
export class CreatePlanUseCase {
    constructor(
        private readonly idGenerator: IdGenerator,
        private readonly planRepository: PlanRepository,
    ) {}

    public async execute(input: CreatePlanInput): Promise<CreatePlanOutput> {
        const exists = await this.planRepository.existsByCode(input.code);
        if (exists) {
            throw new PlanCodeAlreadyExistsError();
        }
        const now = new Date();
        const plan = Plan.create({
            id: this.idGenerator.generate(),
            code: input.code,
            name: input.name,
            storageBytes: input.storageBytes ?? null,
            maxUsers: input.maxUsers ?? null,
            emailsPerMonth: input.emailsPerMonth ?? null,
            createdAt: now,
            updatedAt: now,
        });
        await this.planRepository.create(plan);
        return { id: plan.id };
    }
}
