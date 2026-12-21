import { Injectable } from "@nestjs/common";

import { UserNotFoundError } from "../../../../domain/errors";
import { CandidateRepository } from "../../../../domain/interfaces";
import { GetCandidateOutput } from "./output";

@Injectable()
export class GetCandidateUseCase {
    constructor(private readonly candidateRepository: CandidateRepository) {}

    public async execute(candidateId: string): Promise<GetCandidateOutput> {
        const candidate = await this.candidateRepository.get(candidateId);
        if (!candidate) {
            throw new UserNotFoundError();
        }
        return {
            id: candidate.id,
            name: candidate.name,
            email: candidate.email.value,
            phone: candidate.phone?.value ?? null,
            cvFileId: candidate.cvFileId,
            createdAt: candidate.createdAt,
            updatedAt: candidate.updatedAt,
        };
    }
}
