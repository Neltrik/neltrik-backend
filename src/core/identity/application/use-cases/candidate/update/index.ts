import { Injectable } from "@nestjs/common";

import { UserNotFoundError } from "../../../../domain/errors";
import { CandidateRepository } from "../../../../domain/interfaces";
import { UpdateCandidateInput } from "./input";
import { UpdateCandidateOutput } from "./output";

@Injectable()
export class UpdateCandidateUseCase {
    constructor(private readonly candidateRepository: CandidateRepository) {}

    public async execute(input: UpdateCandidateInput): Promise<UpdateCandidateOutput> {
        const candidate = await this.candidateRepository.get(input.candidateId);
        if (!candidate) {
            throw new UserNotFoundError();
        }
        candidate.update({
            ...(input.name !== undefined && { name: input.name }),
            ...(input.phone !== undefined && { phone: input.phone }),
            ...(input.cvFileId !== undefined && { cvFileId: input.cvFileId }),
        });
        await this.candidateRepository.update(candidate);
        return { success: true };
    }
}
