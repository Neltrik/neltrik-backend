import { forwardRef, HttpStatus, Module, OnModuleInit } from "@nestjs/common";

import { TenantModule } from "@/core/tenant/tenant.module";
import { DomainStatusRegistry } from "@/shared/http";

import { PlanApi, TenantSubscriptionApi } from "./api";
import { PlanApiImpl } from "./api/plan/impl";
import { TenantSubscriptionApiImpl } from "./api/tenant-subscription/impl";
import {
    ChangeTenantSubscriptionPlanUseCase,
    CreatePlanUseCase,
    CreateTenantSubscriptionUseCase,
    GetPlanUseCase,
    GetTenantSubscriptionUseCase,
    ListPlansUseCase,
    ListTenantSubscriptionsUseCase,
    ReactivateTenantSubscriptionUseCase,
    SuspendTenantSubscriptionUseCase,
    UpdatePlanUseCase,
} from "./application/use-cases";
import {
    CreateTenantSubscriptionOhsUseCase,
    DeleteTenantSubscriptionUseCase,
    GetActiveTenantSubscriptionOhsUseCase,
    GetPlanLimitsOhsUseCase,
    GetTenantPlanOhsUseCase,
} from "./application/use-cases-ohs";
import { DOMAIN_ERROR_CODES } from "./domain/errors";
import { PlanRepository, TenantSubscriptionRepository } from "./domain/interfaces";
import { PrismaPlanRepository, PrismaTenantSubscriptionRepository } from "./infrastructure/repositories";
import { PlanController, TenantSubscriptionController } from "./presentation/controllers";

@Module({
    controllers: [PlanController, TenantSubscriptionController],
    providers: [
        ChangeTenantSubscriptionPlanUseCase,
        CreatePlanUseCase,
        CreateTenantSubscriptionUseCase,
        GetPlanUseCase,
        GetTenantSubscriptionUseCase,
        ListPlansUseCase,
        ListTenantSubscriptionsUseCase,
        ReactivateTenantSubscriptionUseCase,
        SuspendTenantSubscriptionUseCase,
        UpdatePlanUseCase,
        CreateTenantSubscriptionOhsUseCase,
        DeleteTenantSubscriptionUseCase,
        GetActiveTenantSubscriptionOhsUseCase,
        GetPlanLimitsOhsUseCase,
        GetTenantPlanOhsUseCase,
        {
            provide: PlanApi,
            useClass: PlanApiImpl,
        },
        {
            provide: TenantSubscriptionApi,
            useClass: TenantSubscriptionApiImpl,
        },
        {
            provide: PlanRepository,
            useClass: PrismaPlanRepository,
        },
        {
            provide: TenantSubscriptionRepository,
            useClass: PrismaTenantSubscriptionRepository,
        },
    ],
    imports: [forwardRef(() => TenantModule)],
    exports: [PlanApi, TenantSubscriptionApi],
})
export class BillingModule implements OnModuleInit {
    public onModuleInit(): void {
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.PLAN_CODE_ALREADY_EXISTS, HttpStatus.CONFLICT);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.TENANT_SUBSCRIPTION_ALREADY_ACTIVE, HttpStatus.CONFLICT);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.TENANT_SUBSCRIPTION_ALREADY_SUSPENDED, HttpStatus.CONFLICT);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.PLAN_NOT_FOUND, HttpStatus.NOT_FOUND);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.TENANT_SUBSCRIPTION_NOT_FOUND, HttpStatus.NOT_FOUND);
    }
}
