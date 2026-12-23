import { Injectable } from "@nestjs/common";

import { UserNotFoundError } from "../../../../domain/errors";
import { CandidateRepository } from "../../../../domain/interfaces";
import { DeleteCandidateOhsOutput } from "./output";

@Injectable()
export class DeleteCandidateOhsUseCase {
    constructor(private readonly candidateRepository: CandidateRepository) {}

    public async execute(userId: string): Promise<DeleteCandidateOhsOutput> {
        const user = await this.candidateRepository.get(userId);
        if (!user) {
            throw new UserNotFoundError();
        }
        await this.candidateRepository.delete(userId);
        return { id: user.id };
    }
}
