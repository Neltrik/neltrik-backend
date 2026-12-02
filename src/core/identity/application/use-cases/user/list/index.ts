import { Injectable } from "@nestjs/common";

import { UserRepository } from "../../../../domain/interfaces";
import { GetUsersOutput } from "./output";

@Injectable()
export class ListUsersUseCase {
    constructor(private readonly userRepository: UserRepository) {}

    public async execute(): Promise<GetUsersOutput[]> {
        const users = await this.userRepository.list();
        return users.map((user) => ({
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            tenantId: user.tenantId,
            status: user.status,
            suspendedAt: user.suspendedAt,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            isPlatformAdmin: user.isPlatformAdmin,
        }));
    }
}
