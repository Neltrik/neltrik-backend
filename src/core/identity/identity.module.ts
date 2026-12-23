import { forwardRef, HttpStatus, Module, OnModuleInit } from "@nestjs/common";

import { AuditModule } from "@/core/audit/audit.module";
import { AuthenticationModule } from "@/core/authentication/authentication.module";
import { AuthorizationModule } from "@/core/authorization/authorization.module";
import { NotificationsModule } from "@/core/notifications/notifications.module";
import { TenantModule } from "@/core/tenant/tenant.module";
import { DomainStatusRegistry } from "@/shared/http";

import { CandidateApi, UserApi } from "./api";
import { CandidateApiImpl } from "./api/candidate/impl";
import { UserApiImpl } from "./api/organization-users/impl";
import {
    GetCandidateUseCase,
    ListOrganizationUsersUseCase,
    ReactivateOrganizationUserUseCase,
    SoftDeleteCandidateUseCase,
    SuspendOrganizationUserUseCase,
    UpdateCandidateUseCase,
} from "./application/use-cases";
import {
    CheckCandidateEmailAvailabilityOhsUseCase,
    CreateCandidateOhsUseCase,
    DeleteCandidateOhsUseCase,
    DeleteOrganizationUserOhsUseCase,
    GetOrganizationUserByIdOhsUseCase,
    ListOrganizationUserOhsUseCase,
    RegisterOrganizationUserOhsUseCase,
} from "./application/use-cases-ohs";
import { DOMAIN_ERROR_CODES } from "./domain/errors";
import { CandidateRepository, OrganizationUserRepository } from "./domain/interfaces";
import { PrismaCandidateRepository, PrismaOrganizationUserRepository } from "./infrastructure/repositories";
import { CandidateController, OrganizationUserController } from "./presentation/controllers";

@Module({
    controllers: [CandidateController, OrganizationUserController],
    providers: [
        GetCandidateUseCase,
        ListOrganizationUsersUseCase,
        ReactivateOrganizationUserUseCase,
        SoftDeleteCandidateUseCase,
        SuspendOrganizationUserUseCase,
        UpdateCandidateUseCase,
        CheckCandidateEmailAvailabilityOhsUseCase,
        CreateCandidateOhsUseCase,
        DeleteCandidateOhsUseCase,
        DeleteOrganizationUserOhsUseCase,
        GetOrganizationUserByIdOhsUseCase,
        ListOrganizationUserOhsUseCase,
        RegisterOrganizationUserOhsUseCase,
        {
            provide: UserApi,
            useClass: UserApiImpl,
        },
        {
            provide: CandidateApi,
            useClass: CandidateApiImpl,
        },
        {
            provide: CandidateRepository,
            useClass: PrismaCandidateRepository,
        },
        {
            provide: OrganizationUserRepository,
            useClass: PrismaOrganizationUserRepository,
        },
    ],
    imports: [
        AuditModule,
        forwardRef(() => AuthenticationModule),
        forwardRef(() => AuthorizationModule),
        NotificationsModule,
        forwardRef(() => TenantModule),
    ],
    exports: [UserApi, CandidateApi],
})
export class IdentityModule implements OnModuleInit {
    public onModuleInit(): void {
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.USER_NOT_FOUND, HttpStatus.NOT_FOUND);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.EMAIL_ALREADY_EXISTS, HttpStatus.CONFLICT);
    }
}
