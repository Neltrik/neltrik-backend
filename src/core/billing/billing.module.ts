import { Module } from "@nestjs/common";

import { CreatePlanUseCase } from "./application/use-cases";
import { PlanRepository } from "./domain/interfaces";
import { PrismaPlanRepository } from "./infrastructure/repositories";

@Module({
    providers: [
        CreatePlanUseCase,
        {
            provide: PlanRepository,
            useClass: PrismaPlanRepository,
        },
    ],
})
export class BillingModule {}
