import { HttpStatus, Module, OnModuleInit } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";

import { env } from "@/config/index";
import { AuthorizationModule } from "@/core/authorization/authorization.module";
import { BillingModule } from "@/core/billing/billing.module";
import { CompanyModule } from "@/core/company/company.module";
import { IdentityModule } from "@/core/identity/identity.module";
import { NotificationsModule } from "@/core/notifications/notifications.module";
import { TenantModule } from "@/core/tenant/tenant.module";
import { SessionValidator } from "@/shared/auth";
import { DomainStatusRegistry } from "@/shared/http";

import { AuthenticationSessionApi } from "./api";
import { AuthenticationSessionApiImpl } from "./api/authentication-session/impl";
import {
    GetAccountByEmailUseCase,
    GetAccountByUserIdUseCase,
    GetSessionUseCase,
    ListSessionsUseCase,
    LoginUseCase,
    LogoutUseCase,
    RefreshTokenUseCase,
    RegisterOrganizationUserUseCase,
    RequestCandidateRegistrationUseCase,
    RequestEmailVerificationUseCase,
    RequestPasswordResetUseCase,
    ResetPasswordUseCase,
    RevokeAllSessionsUseCase,
    RevokeSessionUseCase,
    ValidateEmailVerificationUseCase,
    ValidateSessionUseCase,
    VerifyCandidateRegistrationUseCase,
} from "./application/use-cases";
import { RevokeAllSessionsOhsUseCase } from "./application/use-cases-ohs";
import { DOMAIN_ERROR_CODES } from "./domain/errors";
import {
    AuthenticationAccountRepository,
    AuthenticationSessionRepository,
    AuthenticationStrategyFactory,
    AuthenticationTokenProvider,
    EmailVerificationRepository,
    PasswordHasherProvider,
    PasswordResetRepository,
    SecureCodeGeneratorProvider,
    Sha256HasherProvider,
} from "./domain/interfaces";
import {
    PasswordHasher,
    SecureCodeGenerator,
    SessionValidatorProvider,
    Sha256Hasher,
    TokenProvider,
} from "./infrastructure/providers";
import {
    PrismaAuthenticationAccountRepository,
    PrismaAuthenticationSessionRepository,
    PrismaEmailVerificationRepository,
    PrismaPasswordResetRepository,
} from "./infrastructure/repositories";
import { EmailPasswordProviderStrategy, ProviderAuthenticationStrategyFactory } from "./infrastructure/strategies";
import {
    AccountController,
    AuthController,
    EmailVerificationController,
    PasswordResetController,
    SessionController,
} from "./presentation/controllers";

@Module({
    controllers: [
        AccountController,
        AuthController,
        EmailVerificationController,
        PasswordResetController,
        SessionController,
    ],
    providers: [
        GetAccountByEmailUseCase,
        GetAccountByUserIdUseCase,
        GetSessionUseCase,
        ListSessionsUseCase,
        LoginUseCase,
        LogoutUseCase,
        RefreshTokenUseCase,
        RegisterOrganizationUserUseCase,
        RequestCandidateRegistrationUseCase,
        RequestEmailVerificationUseCase,
        RequestPasswordResetUseCase,
        ResetPasswordUseCase,
        RevokeAllSessionsUseCase,
        RevokeSessionUseCase,
        ValidateEmailVerificationUseCase,
        ValidateSessionUseCase,
        VerifyCandidateRegistrationUseCase,
        RevokeAllSessionsOhsUseCase,
        EmailPasswordProviderStrategy,
        {
            provide: AuthenticationStrategyFactory,
            useClass: ProviderAuthenticationStrategyFactory,
        },
        {
            provide: PasswordHasherProvider,
            useClass: PasswordHasher,
        },
        {
            provide: AuthenticationTokenProvider,
            useClass: TokenProvider,
        },
        {
            provide: Sha256HasherProvider,
            useClass: Sha256Hasher,
        },
        {
            provide: SecureCodeGeneratorProvider,
            useClass: SecureCodeGenerator,
        },
        {
            provide: AuthenticationAccountRepository,
            useClass: PrismaAuthenticationAccountRepository,
        },
        {
            provide: AuthenticationSessionRepository,
            useClass: PrismaAuthenticationSessionRepository,
        },
        {
            provide: EmailVerificationRepository,
            useClass: PrismaEmailVerificationRepository,
        },
        {
            provide: PasswordResetRepository,
            useClass: PrismaPasswordResetRepository,
        },
        {
            provide: SessionValidator,
            useClass: SessionValidatorProvider,
        },
        {
            provide: AuthenticationSessionApi,
            useClass: AuthenticationSessionApiImpl,
        },
    ],
    imports: [
        JwtModule.register({ secret: env.JWT_SECRET }),
        AuthorizationModule,
        BillingModule,
        CompanyModule,
        IdentityModule,
        NotificationsModule,
        TenantModule,
    ],
    exports: [SessionValidator, AuthenticationSessionApi],
})
export class AuthenticationModule implements OnModuleInit {
    public onModuleInit(): void {
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.INVALID_REFRESH_TOKEN, HttpStatus.UNAUTHORIZED);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.SESSION_EXPIRED, HttpStatus.UNAUTHORIZED);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.SESSION_REVOKED, HttpStatus.UNAUTHORIZED);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.INVALID_CREDENTIALS, HttpStatus.UNAUTHORIZED);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.AUTHENTICATION_ACCOUNT_NOT_FOUND, HttpStatus.NOT_FOUND);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.UNAUTHORIZED_SESSION, HttpStatus.UNAUTHORIZED);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.SESSION_NOT_FOUND, HttpStatus.NOT_FOUND);
    }
}
