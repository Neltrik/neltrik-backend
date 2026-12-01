import { Injectable } from "@nestjs/common";

import { MembershipNotFoundError } from "../../../../domain/errors";
import { MembershipRepository } from "../../../../domain/interfaces";
import { RemoveMembershipOhsUseCaseInput } from "./input";

@Injectable()
export class RemoveMembershipOhsUseCase {
    constructor(private readonly membershipRepository: MembershipRepository) {}

    public async execute(input: RemoveMembershipOhsUseCaseInput): Promise<void> {
        const membership = await this.membershipRepository.findByUserAndCompany(input.userId, input.companyId);
        if (!membership) {
            throw new MembershipNotFoundError();
        }
        await this.membershipRepository.delete(input.userId, input.companyId);
    }
}
