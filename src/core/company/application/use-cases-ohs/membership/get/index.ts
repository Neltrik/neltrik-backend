import { Injectable } from "@nestjs/common";

import { MembershipNotFoundError } from "../../../../domain/errors";
import { MembershipRepository } from "../../../../domain/interfaces";
import { GetMembershipOhsOutput } from "./output";

@Injectable()
export class GetMembershipOhsUseCase {
    constructor(private readonly membershipRepository: MembershipRepository) {}

    public async execute(id: string): Promise<GetMembershipOhsOutput> {
        const membership = await this.membershipRepository.findById(id);
        if (!membership) {
            throw new MembershipNotFoundError();
        }
        return { membership };
    }
}
