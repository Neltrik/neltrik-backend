import { Injectable } from "@nestjs/common";

import {
    CheckCandidateEmailAvailabilityOhsUseCase,
    CreateCandidateOhsUseCase,
    DeleteCandidateOhsUseCase,
} from "../../application/use-cases-ohs";
import { CandidateApi } from "./contract";
import type { CreateCandidateRequestDto, DeleteCandidateResultDto, RegisterCandidateResultDto } from "./result.dto";

@Injectable()
export class CandidateApiImpl extends CandidateApi {
    constructor(
        private readonly checkCandidateEmailAvailabilityOhsUseCase: CheckCandidateEmailAvailabilityOhsUseCase,
        private readonly createCandidateOhsUseCase: CreateCandidateOhsUseCase,
        private readonly deleteCandidateOhsUseCase: DeleteCandidateOhsUseCase,
    ) {
        super();
    }

    public async create(input: CreateCandidateRequestDto): Promise<RegisterCandidateResultDto> {
        const user = await this.createCandidateOhsUseCase.execute(input);
        return user;
    }

    public async delete(id: string): Promise<DeleteCandidateResultDto> {
        return await this.deleteCandidateOhsUseCase.execute(id);
    }

    public async validateEmailAvailability(email: string): Promise<void> {
        await this.checkCandidateEmailAvailabilityOhsUseCase.execute(email);
    }
}
