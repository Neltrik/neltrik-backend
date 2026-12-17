import { Injectable } from "@nestjs/common";

import { UserNotFoundError } from "../../../../domain/errors";
import { OrganizationUserRepository } from "../../../../domain/interfaces";
import { DeleteUserOhsOutput } from "./output";

@Injectable()
export class DeleteOrganizationUserOhsUseCase {
    constructor(private readonly userRepository: OrganizationUserRepository) {}

    public async execute(userId: string): Promise<DeleteUserOhsOutput> {
        const user = await this.userRepository.get(userId);
        if (!user) {
            throw new UserNotFoundError();
        }
        await this.userRepository.delete(userId);
        return { id: user.id };
    }
}
