import { Injectable } from "@nestjs/common";

import { OrganizationUserRepository } from "../../../../domain/interfaces";
import { GetUsersOhsOutput } from "./output";

@Injectable()
export class ListOrganizationUserOhsUseCase {
    constructor(private readonly userRepository: OrganizationUserRepository) {}

    public async execute(): Promise<GetUsersOhsOutput[]> {
        const users = await this.userRepository.list();
        return users.map((user) => ({
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email.value,
            tenantId: user.tenantId,
            status: user.status,
            suspendedAt: user.suspendedAt,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            isPlatformAdmin: user.isPlatformAdmin,
        }));
    }
}
