import { Injectable } from "@nestjs/common";

import { UnsupportedProviderError } from "../../../../domain/errors";
import { AuthenticationStrategyFactory, ProviderAuthenticationStrategy } from "../../../../domain/interfaces";
import { EmailPasswordProviderStrategy } from "../email-password";

@Injectable()
export class ProviderAuthenticationStrategyFactory extends AuthenticationStrategyFactory {
    constructor(private readonly emailPasswordStrategy: EmailPasswordProviderStrategy) {
        super();
    }

    public create(provider: string): ProviderAuthenticationStrategy {
        switch (provider) {
            case "email-password":
                return this.emailPasswordStrategy;
            default:
                throw new UnsupportedProviderError();
        }
    }
}
