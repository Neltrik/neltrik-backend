import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { randomUUID } from "crypto";

import { env } from "@/config/env";
import { MAX_AGE } from "@/shared/auth";

import { TokenProvider } from "./index";

jest.mock("@nestjs/jwt", () => ({
    JwtService: jest.fn().mockImplementation(() => ({ signAsync: jest.fn() })),
}));
jest.mock("crypto", () => {
    const actualCrypto: typeof crypto = jest.requireActual("crypto");
    return {
        ...actualCrypto,
        randomUUID: jest.fn(),
    };
});
jest.mock("bcrypt", () => ({
    hash: jest.fn(),
    compare: jest.fn(),
}));

describe("TokenProvider", () => {
    const makeSut = () => {
        const jwtService = new JwtService();
        const signAsyncMock = jest.spyOn(jwtService, "signAsync");
        const sut = new TokenProvider(jwtService);
        return { sut, jwtService, signAsyncMock };
    };

    beforeEach(() => jest.clearAllMocks());

    describe("generateAccessToken", () => {
        it("should generate an access token", async () => {
            const { sut, signAsyncMock } = makeSut();
            signAsyncMock.mockResolvedValue("access-token");
            const result = await sut.generateAccessToken({
                userId: "user-id",
                email: "john@company.com",
                isPlatformAdmin: true,
                tenantId: "tenant-id",
                sessionId: "session-id",
            });
            expect(signAsyncMock).toHaveBeenCalledTimes(1);
            expect(signAsyncMock).toHaveBeenCalledWith({
                sub: "user-id",
                email: "john@company.com",
                tenantId: "tenant-id",
                isPlatformAdmin: true,
                sessionId: "session-id",
            });
            expect(result).toBe("access-token");
        });

        it("should propagate JWT generation errors", async () => {
            const { sut, signAsyncMock } = makeSut();
            signAsyncMock.mockRejectedValue(new Error("JWT generation failed"));
            await expect(
                sut.generateAccessToken({
                    userId: "user-id",
                    email: "john@company.com",
                    isPlatformAdmin: false,
                    tenantId: "tenant-id",
                    sessionId: "session-id",
                }),
            ).rejects.toThrow("JWT generation failed");
        });
    });

    describe("generateRefreshToken", () => {
        it("should generate a refresh token", () => {
            const { sut } = makeSut();
            (randomUUID as jest.Mock).mockReturnValue("refresh-token");
            const result = sut.generateRefreshToken();
            expect(randomUUID).toHaveBeenCalledTimes(1);
            expect(result).toBe("refresh-token");
        });

        it("should generate different refresh tokens", () => {
            const { sut } = makeSut();
            (randomUUID as jest.Mock).mockReturnValueOnce("refresh-token-1").mockReturnValueOnce("refresh-token-2");
            const firstToken = sut.generateRefreshToken();
            const secondToken = sut.generateRefreshToken();
            expect(firstToken).not.toBe(secondToken);
        });
    });

    describe("hashRefreshToken", () => {
        it("should hash a refresh token", async () => {
            const { sut } = makeSut();
            (bcrypt.hash as jest.Mock).mockResolvedValue("hashed-refresh-token");
            const result = await sut.hashRefreshToken("refresh-token");
            expect(bcrypt.hash).toHaveBeenCalledWith("refresh-token", 10);
            expect(result).toBe("hashed-refresh-token");
        });

        it("should propagate hashing errors", async () => {
            const { sut } = makeSut();
            (bcrypt.hash as jest.Mock).mockRejectedValue(new Error("Hashing failed"));
            await expect(sut.hashRefreshToken("refresh-token")).rejects.toThrow("Hashing failed");
        });
    });

    describe("compareRefreshToken", () => {
        it("should return true when refresh token matches the hash", async () => {
            const { sut } = makeSut();
            (bcrypt.compare as jest.Mock).mockResolvedValue(true);
            const result = await sut.compareRefreshToken("refresh-token", "hashed-token");
            expect(bcrypt.compare).toHaveBeenCalledWith("refresh-token", "hashed-token");
            expect(result).toBe(true);
        });

        it("should return false when refresh token does not match the hash", async () => {
            const { sut } = makeSut();
            (bcrypt.compare as jest.Mock).mockResolvedValue(false);
            const result = await sut.compareRefreshToken("another-refresh-token", "hashed-token");
            expect(result).toBe(false);
        });

        it("should propagate comparison errors", async () => {
            const { sut } = makeSut();
            (bcrypt.compare as jest.Mock).mockRejectedValue(new Error("Comparison failed"));
            await expect(sut.compareRefreshToken("refresh-token", "invalid-hash")).rejects.toThrow("Comparison failed");
        });
    });

    describe("calculateRefreshTokenExpiration", () => {
        it("should calculate the refresh token expiration date", () => {
            const { sut } = makeSut();
            const before = Date.now();
            const result = sut.calculateRefreshTokenExpiration();
            const after = Date.now();
            const expectedDuration = env.JWT_REFRESH_TOKEN_EXPIRES_IN * 1000;
            expect(result).toBeInstanceOf(Date);
            expect(result.getTime()).toBeGreaterThanOrEqual(before + expectedDuration);
            expect(result.getTime()).toBeLessThanOrEqual(after + expectedDuration);
        });
    });

    describe("calculateAccessTokenExpiration", () => {
        it("should calculate the access token expiration date", () => {
            const { sut } = makeSut();
            const before = Date.now();
            const result = sut.calculateAccessTokenExpiration();
            const after = Date.now();
            expect(result).toBeInstanceOf(Date);
            expect(result.getTime()).toBeGreaterThanOrEqual(before + MAX_AGE.ACCESS_TOKEN);
            expect(result.getTime()).toBeLessThanOrEqual(after + MAX_AGE.ACCESS_TOKEN);
        });
    });
});
