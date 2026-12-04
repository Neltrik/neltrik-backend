import { Injectable } from "@nestjs/common";

import { UserApi } from "@/core/identity/api";
import { CsrfTokenProvider } from "@/shared/auth/providers";

import {
    AuthenticationAccountNotFoundError,
    InvalidRefreshTokenError,
    SessionExpiredError,
    SessionRevokedError,
} from "../../../../domain/errors";
import {
    AuthenticationAccountRepository,
    AuthenticationSessionRepository,
    AuthenticationTokenProvider,
    Sha256HasherProvider,
} from "../../../../domain/interfaces";
import { ExpirationDate } from "../../../../domain/value-objects";
import { type RefreshTokenOutput } from "./output";

@Injectable()
export class RefreshTokenUseCase {
    constructor(
        private readonly userApi: UserApi,
        private readonly csrfTokenProvider: CsrfTokenProvider,
        private readonly accountRepository: AuthenticationAccountRepository,
        private readonly sessionRepository: AuthenticationSessionRepository,
        private readonly tokenProvider: AuthenticationTokenProvider,
        private readonly sha256Hasher: Sha256HasherProvider,
    ) {}

    public async execute(refreshToken: string | undefined): Promise<RefreshTokenOutput> {
        if (!refreshToken) {
            throw new InvalidRefreshTokenError();
        }
        const refreshTokenHash = this.sha256Hasher.hash(refreshToken);
        const session = await this.sessionRepository.findByRefreshTokenHash(refreshTokenHash);
        if (!session) {
            throw new InvalidRefreshTokenError();
        }
        if (session.isExpired()) {
            throw new SessionExpiredError();
        }
        if (session.isRevoked()) {
            throw new SessionRevokedError();
        }
        if (session.isRefreshTokenExpired()) {
            throw new InvalidRefreshTokenError();
        }
        const account = await this.accountRepository.findById(session.authenticationAccountId);
        if (!account) {
            throw new AuthenticationAccountNotFoundError();
        }
        const identityUser = await this.userApi.getUserById(account.userId);
        const accessToken = await this.tokenProvider.generateAccessToken({
            userId: account.userId,
            email: account.email,
            tenantId: identityUser.tenantId,
            isPlatformAdmin: identityUser.isPlatformAdmin,
            sessionId: session.id,
        });
        const newRefreshToken = this.tokenProvider.generateRefreshToken();
        const newRefreshTokenHash = this.sha256Hasher.hash(newRefreshToken);
        const newRefreshTokenExpiresAt = this.tokenProvider.calculateRefreshTokenExpiration();
        const csrfToken = this.csrfTokenProvider.generate(session.id);
        session.renew(newRefreshTokenHash, session.expiresAt, ExpirationDate.create(newRefreshTokenExpiresAt));
        await this.sessionRepository.update(session);
        return { accessToken, refreshToken: newRefreshToken, csrfToken };
    }
}
