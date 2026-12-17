import { Injectable } from "@nestjs/common";

import { OrganizationUserRepository } from "../../../../domain/interfaces";
import { GetUsersOutput } from "./output";

@Injectable()
export class ListOrganizationUsersUseCase {
    constructor(private readonly organizationUserRepository: OrganizationUserRepository) {}

    public async execute(): Promise<GetUsersOutput[]> {
        const organizationUsers = await this.organizationUserRepository.list();
        return organizationUsers.map((organizationUser) => ({
            id: organizationUser.id,
            firstName: organizationUser.firstName,
            lastName: organizationUser.lastName,
            email: organizationUser.email,
            tenantId: organizationUser.tenantId,
            status: organizationUser.status,
            suspendedAt: organizationUser.suspendedAt,
            createdAt: organizationUser.createdAt,
            updatedAt: organizationUser.updatedAt,
            isPlatformAdmin: organizationUser.isPlatformAdmin,
        }));
    }
}
