import { Module } from "@nestjs/common";

import { CreatePlanUseCase, GetPlanUseCase, ListPlansUseCase, UpdatePlanUseCase } from "./application/use-cases";
import { GetPlanLimitsOhsUseCase } from "./application/use-cases-ohs";
import { PlanRepository } from "./domain/interfaces";
import { PrismaPlanRepository } from "./infrastructure/repositories";
import { PlanController } from "./presentation/controllers";

@Module({
    controllers: [PlanController],
    providers: [
        CreatePlanUseCase,
        GetPlanUseCase,
        ListPlansUseCase,
        UpdatePlanUseCase,
        GetPlanLimitsOhsUseCase,
        {
            provide: PlanRepository,
            useClass: PrismaPlanRepository,
        },
    ],
})
export class BillingModule {}
