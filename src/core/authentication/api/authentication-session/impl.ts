import { Injectable } from "@nestjs/common";

import { RevokeAllSessionsOhsUseCase } from "../../application/use-cases-ohs";
import { AuthenticationSessionApi } from "./contract";

@Injectable()
export class AuthenticationSessionApiImpl extends AuthenticationSessionApi {
    constructor(private readonly revokeAllSessionsOhsUseCase: RevokeAllSessionsOhsUseCase) {
        super();
    }

    public async revokeAllSessions(accountId: string): Promise<void> {
        await this.revokeAllSessionsOhsUseCase.execute(accountId);
    }
}
