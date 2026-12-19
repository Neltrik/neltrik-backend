import { Injectable } from "@nestjs/common";

import { IdGenerator } from "@/shared/id-generator";

import { Candidate } from "../../../../domain/entities";
import { CandidateRepository } from "../../../../domain/interfaces";
import { Email, Phone } from "../../../../domain/value-objects";
import { CreateCandidateOhsInput } from "./input";
import { CreateCandidateOhsOutput } from "./output";

@Injectable()
export class CreateCandidateOhsUseCase {
    constructor(
        private readonly idGenerator: IdGenerator,
        private readonly candidateRepository: CandidateRepository,
    ) {}

    public async execute(input: CreateCandidateOhsInput): Promise<CreateCandidateOhsOutput> {
        const email = Email.create(input.email);
        const phone = input.phone ? Phone.create(input.phone) : null;
        const now = new Date();
        const candidate = Candidate.create({
            id: this.idGenerator.generate(),
            name: input.name,
            email,
            phone,
            cvFileId: input.cvFileId ?? null,
            createdAt: now,
            updatedAt: now,
        });
        const created = await this.candidateRepository.create(candidate);
        return { id: created.id };
    }
}
