import { Injectable } from "@nestjs/common";

import { MembershipNotFoundError } from "../../../../domain/errors";
import { MembershipRepository } from "../../../../domain/interfaces";
import { FindActiveByUserAndCompanyOhsInput } from "./input";
import { GetMembershipOhsOutput } from "./output";

@Injectable()
export class FindActiveByUserAndCompanyOhsUseCase {
    constructor(private readonly membershipRepository: MembershipRepository) {}

    public async execute(input: FindActiveByUserAndCompanyOhsInput): Promise<GetMembershipOhsOutput> {
        const membership = await this.membershipRepository.findActiveByUserAndCompany(input.userId, input.companyId);
        if (!membership) {
            throw new MembershipNotFoundError();
        }
        return { membership };
    }
}
