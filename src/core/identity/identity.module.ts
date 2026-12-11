import { forwardRef, HttpStatus, Module, OnModuleInit } from "@nestjs/common";

import { AuditModule } from "@/core/audit/audit.module";
import { AuthorizationModule } from "@/core/authorization/authorization.module";
import { TenantModule } from "@/core/tenant/tenant.module";
import { DomainStatusRegistry } from "@/shared/http";

import { UserApi } from "./api";
import { UserApiImpl } from "./api/user/impl";
import { ListUsersUseCase, ReactivateUserUseCase, SuspendUserUseCase } from "./application/use-cases";
import {
    DeleteUserOhsUseCase,
    GetUserByIdOhsUseCase,
    ListUsersOhsUseCase,
    RegisterUserOhsUseCase,
} from "./application/use-cases-ohs";
import { DOMAIN_ERROR_CODES } from "./domain/errors";
import { UserRepository } from "./domain/interfaces";
import { PrismaUserRepository } from "./infrastructure/repositories";
import { UserController } from "./presentation/controllers/user";

@Module({
    controllers: [UserController],
    providers: [
        ListUsersUseCase,
        ReactivateUserUseCase,
        SuspendUserUseCase,
        DeleteUserOhsUseCase,
        GetUserByIdOhsUseCase,
        ListUsersOhsUseCase,
        RegisterUserOhsUseCase,
        {
            provide: UserApi,
            useClass: UserApiImpl,
        },
        {
            provide: UserRepository,
            useClass: PrismaUserRepository,
        },
    ],
    imports: [AuditModule, forwardRef(() => AuthorizationModule), forwardRef(() => TenantModule)],
    exports: [UserApi],
})
export class IdentityModule implements OnModuleInit {
    public onModuleInit(): void {
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.USER_NOT_FOUND, HttpStatus.NOT_FOUND);
    }
}
