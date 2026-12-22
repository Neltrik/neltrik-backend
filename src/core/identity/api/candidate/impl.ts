import { Injectable } from "@nestjs/common";

import { CheckCandidateEmailAvailabilityOhsUseCase } from "../../application/use-cases-ohs";
import { CandidateApi } from "./contract";

@Injectable()
export class CandidateApiImpl extends CandidateApi {
    constructor(private readonly checkCandidateEmailAvailabilityOhsUseCase: CheckCandidateEmailAvailabilityOhsUseCase) {
        super();
    }

    public async validateEmailAvailability(email: string): Promise<void> {
        await this.checkCandidateEmailAvailabilityOhsUseCase.execute(email);
    }
}
