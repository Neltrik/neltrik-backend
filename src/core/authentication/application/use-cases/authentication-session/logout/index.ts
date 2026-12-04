import { Injectable } from "@nestjs/common";

import { InvalidRefreshTokenError } from "../../../../domain/errors";
import { AuthenticationSessionRepository, Sha256HasherProvider } from "../../../../domain/interfaces";

@Injectable()
export class LogoutUseCase {
    constructor(
        private readonly sessionRepository: AuthenticationSessionRepository,
        private readonly sha256Hasher: Sha256HasherProvider,
    ) {}

    public async execute(refreshToken: string | undefined): Promise<void> {
        if (!refreshToken) {
            throw new InvalidRefreshTokenError();
        }
        const refreshTokenHash = this.sha256Hasher.hash(refreshToken);
        const session = await this.sessionRepository.findByRefreshTokenHash(refreshTokenHash);
        if (!session) {
            throw new InvalidRefreshTokenError();
        }
        session.revoke();
        await this.sessionRepository.update(session);
    }
}
