import { CsrfTokenProvider } from "@/shared/auth/providers";
import { KeyValueStorageProvider } from "@/shared/redis";

import { PasswordHasherProvider, SecureCodeGeneratorProvider } from "../../domain/interfaces";
import { Sha256Hasher, TokenProvider } from "../../infrastructure/providers";
import { EmailPasswordProviderStrategy, ProviderAuthenticationStrategyFactory } from "../../infrastructure/strategies";

export class ProviderAuthenticationStrategySpy extends EmailPasswordProviderStrategy {
    public override authenticate = jest.fn();
    public override register = jest.fn();
}

export class SecureCodeGeneratorProviderSpy extends SecureCodeGeneratorProvider {
    public generate = jest.fn<string, [number?]>();
}

export class KeyValueStorageProviderSpy extends KeyValueStorageProvider {
    public set = jest.fn<Promise<void>, [string, string, number?]>();
    public get = jest.fn<Promise<string | null>, [string]>();
    public delete = jest.fn<Promise<void>, [string]>();
}

export class ProviderAuthenticationStrategyFactorySpy extends ProviderAuthenticationStrategyFactory {
    public readonly strategy: ProviderAuthenticationStrategySpy;
    constructor() {
        const strategy = new ProviderAuthenticationStrategySpy();
        super(strategy);
        this.strategy = strategy;
    }
    public override create = jest.fn(() => this.strategy);
}

export class TokenProviderSpy extends TokenProvider {
    constructor() {
        super({} as never);
    }

    public override generateAccessToken = jest.fn();
    public override generateRefreshToken = jest.fn();
    public override hashRefreshToken = jest.fn();
    public override compareRefreshToken = jest.fn();
    public override calculateRefreshTokenExpiration = jest.fn();
    public override calculateAccessTokenExpiration = jest.fn();
}

export class Sha256HasherSpy extends Sha256Hasher {
    constructor() {
        super();
    }

    public override hash = jest.fn();
}

export class HasherSpy extends PasswordHasherProvider {
    public hash = jest.fn<Promise<string>, [string]>();
    public compare = jest.fn<Promise<boolean>, [string, string]>();
}

export class CsrfTokenProviderSpy extends CsrfTokenProvider {
    constructor() {
        super();
    }

    public override generate = jest.fn();
    public override verify = jest.fn();
}
