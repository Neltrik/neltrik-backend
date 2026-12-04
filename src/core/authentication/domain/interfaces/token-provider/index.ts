import { type AccessTokenPayload } from "../../types";

export abstract class AuthenticationTokenProvider {
    public abstract generateAccessToken(payload: AccessTokenPayload): Promise<string>;
    public abstract generateRefreshToken(): string;
    public abstract hashRefreshToken(refreshToken: string): Promise<string>;
    public abstract compareRefreshToken(refreshToken: string, hash: string): Promise<boolean>;
    public abstract calculateRefreshTokenExpiration(): Date;
    public abstract calculateAccessTokenExpiration(): Date;
}
