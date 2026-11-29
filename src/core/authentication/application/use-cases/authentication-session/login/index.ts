import { Injectable } from "@nestjs/common";

import { AuthorizationRoleApi } from "@/core/authorization/api";
import { UserApi } from "@/core/identity/api";
import { CsrfTokenProvider } from "@/shared/auth/providers";
import { IdGenerator } from "@/shared/id-generator";

import { AuthenticationSession } from "../../../../domain/entities";
import { AuthenticationAccountNotFoundError, InvalidCredentialsError } from "../../../../domain/errors";
import { AuthenticationAccountRepository, AuthenticationSessionRepository } from "../../../../domain/interfaces";
import { ExpirationDate } from "../../../../domain/value-objects";
import { Sha256Hasher, TokenProvider } from "../../../../infrastructure/providers";
import { ProviderAuthenticationStrategyFactory } from "../../../../infrastructure/strategies";
import { type LoginInput } from "./input";
import { type LoginOutput } from "./output";

@Injectable()
export class LoginUseCase {
    constructor(
        private readonly authorizationRoleApi: AuthorizationRoleApi,
        private readonly userApi: UserApi,
        private readonly csrfTokenProvider: CsrfTokenProvider,
        private readonly idGenerator: IdGenerator,
        private readonly accountRepository: AuthenticationAccountRepository,
        private readonly sessionRepository: AuthenticationSessionRepository,
        private readonly sha256Hasher: Sha256Hasher,
        private readonly tokenProvider: TokenProvider,
        private readonly strategyFactory: ProviderAuthenticationStrategyFactory,
    ) {}

    public async execute(input: LoginInput): Promise<LoginOutput> {
        const account = await this.accountRepository.findByEmail(input.email);
        if (!account) {
            throw new AuthenticationAccountNotFoundError();
        }
        const strategy = this.strategyFactory.create(account.provider);
        const userProfile = await strategy.authenticate(account, { password: input.password });
        if (!userProfile) {
            throw new InvalidCredentialsError();
        }
        const identityUser = await this.userApi.getUserById(account.userId);
        // const role = await this.authorizationRoleApi.getRoleById(identityUser.roleId);
        const refreshToken = this.tokenProvider.generateRefreshToken();
        const refreshTokenHash = this.sha256Hasher.hash(refreshToken);
        const now = new Date();
        const refreshTokenExpiresAt = this.tokenProvider.calculateRefreshTokenExpiration();
        const session = AuthenticationSession.create({
            id: this.idGenerator.generate(),
            authenticationAccountId: account.id,
            ownerId: account.userId,
            refreshTokenHash,
            expiresAt: ExpirationDate.create(this.tokenProvider.calculateAccessTokenExpiration()),
            refreshTokenExpiresAt: ExpirationDate.create(refreshTokenExpiresAt),
            ipAddress: input.ipAddress ?? null,
            userAgent: input.userAgent ?? null,
            createdAt: now,
            updatedAt: now,
        });
        await this.sessionRepository.create(session);
        const accessToken = await this.tokenProvider.generateAccessToken({
            userId: account.userId,
            email: account.email,
            roleCode: "",
            // roleCode: role.code,
            tenantId: identityUser.tenantId,
            sessionId: session.id,
        });
        const csrfToken = this.csrfTokenProvider.generate(session.id);
        return { sessionId: session.id, accessToken, refreshToken, csrfToken };
    }
}

export { LoginInput };
