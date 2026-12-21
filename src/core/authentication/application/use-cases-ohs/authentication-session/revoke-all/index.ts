import { Injectable } from "@nestjs/common";

import { AuthenticationAccountNotFoundError } from "../../../../domain/errors";
import { AuthenticationAccountRepository, AuthenticationSessionRepository } from "../../../../domain/interfaces";

@Injectable()
export class RevokeAllSessionsOhsUseCase {
    constructor(
        private readonly accountRepository: AuthenticationAccountRepository,
        private readonly sessionRepository: AuthenticationSessionRepository,
    ) {}

    public async execute(accountId: string): Promise<void> {
        const account = await this.accountRepository.findByUserId(accountId);
        if (!account) {
            throw new AuthenticationAccountNotFoundError();
        }
        await this.sessionRepository.revokeAll(account.id);
    }
}
