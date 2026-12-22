import { Injectable } from "@nestjs/common";

import { EmailAlreadyExistsError } from "../../../../domain/errors";
import { CandidateRepository } from "../../../../domain/interfaces";
import { Email } from "../../../../domain/value-objects";

@Injectable()
export class CheckCandidateEmailAvailabilityOhsUseCase {
    constructor(private readonly candidateRepository: CandidateRepository) {}

    public async execute(email: string): Promise<void> {
        const value = Email.create(email);
        const user = await this.candidateRepository.getByEmail(value);
        if (user) {
            throw new EmailAlreadyExistsError();
        }
    }
}
