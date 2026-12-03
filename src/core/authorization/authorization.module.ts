import { HttpStatus, Module, OnModuleInit } from "@nestjs/common";

import { CompanyModule } from "@/core/company/company.module";
import { TenantModule } from "@/core/tenant/tenant.module";
import { PermissionChecker } from "@/shared/authorization";
import { DomainStatusRegistry } from "@/shared/http";

import { AuthorizationPolicyApi, AuthorizationRoleApi } from "./api";
import { AuthorizationPolicyApiImpl } from "./api/policy/impl";
import { AuthorizationRoleApiImpl } from "./api/role/impl";
import {
    AssignPermissionsToRoleUseCase,
    AssociateRolesToTenantUseCase,
    CreatePermissionUseCase,
    CreateRoleUseCase,
    CreateTenantRoleConfigurationUseCase,
    DeleteTenantRoleConfigurationUseCase,
    DisassociateRolesFromTenantUseCase,
    GetPermissionsByRoleUseCase,
    GetRolesByTenantUseCase,
    GetRoleUseCase,
    ListPermissionsUseCase,
    ListRolesUseCase,
    ListTenantRoleConfigurationUseCase,
    MembershipHasPermissionUseCase,
    RemovePermissionsFromRoleUseCase,
    UpdatePermissionUseCase,
    UpdateRoleUseCase,
    UpdateTenantRoleConfigurationUseCase,
} from "./application/use-cases";
import {
    CanAssignRoleToTenantOhsUseCase,
    CanSuspendUserPolicyOhsUseCase,
    GetRoleOhsUseCase,
    GetRolesByTenantOhsUseCase,
} from "./application/use-cases-ohs";
import { DOMAIN_ERROR_CODES } from "./domain/errors/messages";
import {
    PermissionRepository,
    RoleRepository,
    RoleTenantRepository,
    TenantRoleConfigurationRepository,
} from "./domain/interfaces";
import { PermissionCheckerProvider } from "./infrastructure/providers";
import {
    PrismaPermissionRepository,
    PrismaRoleRepository,
    PrismaRoleTenantRepository,
    PrismaTenantRoleConfigurationRepository,
} from "./infrastructure/repositories";
import {
    PermissionController,
    RoleController,
    RolePermissionsController,
    RoleTenantController,
    TenantRoleConfigurationController,
} from "./presentation/controllers";

@Module({
    controllers: [
        PermissionController,
        RoleController,
        RolePermissionsController,
        RoleTenantController,
        TenantRoleConfigurationController,
    ],
    providers: [
        AssignPermissionsToRoleUseCase,
        AssociateRolesToTenantUseCase,
        CreatePermissionUseCase,
        CreateRoleUseCase,
        CreateTenantRoleConfigurationUseCase,
        DeleteTenantRoleConfigurationUseCase,
        DisassociateRolesFromTenantUseCase,
        GetPermissionsByRoleUseCase,
        GetRolesByTenantUseCase,
        GetRoleUseCase,
        ListPermissionsUseCase,
        ListRolesUseCase,
        ListTenantRoleConfigurationUseCase,
        MembershipHasPermissionUseCase,
        RemovePermissionsFromRoleUseCase,
        UpdatePermissionUseCase,
        UpdateRoleUseCase,
        UpdateTenantRoleConfigurationUseCase,
        CanAssignRoleToTenantOhsUseCase,
        CanSuspendUserPolicyOhsUseCase,
        GetRoleOhsUseCase,
        GetRolesByTenantOhsUseCase,
        {
            provide: AuthorizationRoleApi,
            useClass: AuthorizationRoleApiImpl,
        },
        {
            provide: AuthorizationPolicyApi,
            useClass: AuthorizationPolicyApiImpl,
        },
        {
            provide: RoleRepository,
            useClass: PrismaRoleRepository,
        },
        {
            provide: PermissionRepository,
            useClass: PrismaPermissionRepository,
        },
        {
            provide: RoleTenantRepository,
            useClass: PrismaRoleTenantRepository,
        },
        {
            provide: TenantRoleConfigurationRepository,
            useClass: PrismaTenantRoleConfigurationRepository,
        },
        {
            provide: PermissionChecker,
            useClass: PermissionCheckerProvider,
        },
    ],
    imports: [CompanyModule, TenantModule],
    exports: [AuthorizationRoleApi, AuthorizationPolicyApi, PermissionChecker],
})
export class AuthorizationModule implements OnModuleInit {
    public onModuleInit(): void {
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.TENANT_ROLE_CONFIGURATION_NOT_FOUND, HttpStatus.NOT_FOUND);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.ROLE_NOT_ENABLED_FOR_TENANT, HttpStatus.NOT_FOUND);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.ROLE_NOT_FOUND, HttpStatus.NOT_FOUND);
    }
}
