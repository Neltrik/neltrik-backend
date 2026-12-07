import { Module } from "@nestjs/common";

import { PlanRepository } from "./domain/interfaces";
import { PrismaPlanRepository } from "./infrastructure/repositories";

@Module({
    providers: [
        {
            provide: PlanRepository,
            useClass: PrismaPlanRepository,
        },
    ],
})
export class BillingModule {}
