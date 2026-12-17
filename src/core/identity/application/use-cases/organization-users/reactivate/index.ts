import { Injectable } from "@nestjs/common";

import { UserNotFoundError } from "../../../../domain/errors";
import { OrganizationUserRepository } from "../../../../domain/interfaces";

@Injectable()
export class ReactivateOrganizationUserUseCase {
    constructor(private readonly userRepository: OrganizationUserRepository) {}

    public async execute(id: string): Promise<void> {
        const user = await this.userRepository.get(id);
        if (!user) {
            throw new UserNotFoundError();
        }
        user.reactivate();
        await this.userRepository.update(user);
    }
}
