import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { randomUUID } from "crypto";

import { env } from "@/config/env";
import { MAX_AGE } from "@/shared/auth";

import { AuthenticationTokenProvider } from "../../../domain/interfaces";
import { AccessTokenPayload } from "../../../domain/types";

@Injectable()
export class TokenProvider extends AuthenticationTokenProvider {
    private readonly refreshTokenSaltRounds = 10;

    constructor(private readonly jwtService: JwtService) {
        super();
    }

    public async generateAccessToken(payload: AccessTokenPayload): Promise<string> {
        const token: string = await this.jwtService.signAsync({
            sub: payload.userId,
            email: payload.email,
            tenantId: payload.tenantId,
            isPlatformAdmin: payload.isPlatformAdmin,
            sessionId: payload.sessionId,
        });
        return token;
    }

    public generateRefreshToken(): string {
        return randomUUID();
    }

    public async hashRefreshToken(refreshToken: string): Promise<string> {
        return await bcrypt.hash(refreshToken, this.refreshTokenSaltRounds);
    }

    public async compareRefreshToken(refreshToken: string, hash: string): Promise<boolean> {
        return await bcrypt.compare(refreshToken, hash);
    }

    public calculateRefreshTokenExpiration(): Date {
        const expiresInSeconds = env.JWT_REFRESH_TOKEN_EXPIRES_IN;
        return new Date(Date.now() + expiresInSeconds * 1000);
    }

    public calculateAccessTokenExpiration(): Date {
        return new Date(Date.now() + MAX_AGE.ACCESS_TOKEN);
    }
}
