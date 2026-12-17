import { Injectable } from "@nestjs/common";

import { UserNotFoundError } from "../../../../domain/errors";
import { OrganizationUserRepository } from "../../../../domain/interfaces";
import { GetUserByIdOhsOutput } from "./output";

@Injectable()
export class GetOrganizationUserByIdOhsUseCase {
    constructor(private readonly userRepository: OrganizationUserRepository) {}

    public async execute(userId: string): Promise<GetUserByIdOhsOutput> {
        const user = await this.userRepository.get(userId);
        if (!user) {
            throw new UserNotFoundError();
        }
        return {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            tenantId: user.tenantId,
            status: user.status,
            isPlatformAdmin: user.isPlatformAdmin,
            suspendedAt: user.suspendedAt,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };
    }
}
