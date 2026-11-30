import { Injectable } from "@nestjs/common";

import { MembershipApi } from "@/core/company/api";

import { RoleRepository } from "../../../../domain/interfaces";
import { MembershipHasPermissionInput } from "./input";

@Injectable()
export class MembershipHasPermissionUseCase {
    constructor(
        private readonly membershipApi: MembershipApi,
        private readonly roleRepository: RoleRepository,
    ) {}

    public async execute(input: MembershipHasPermissionInput): Promise<boolean> {
        const { companyId, userId } = input;
        const membership = await this.membershipApi.getActiveByUserAndCompany({ companyId, userId });
        const permissions = await this.roleRepository.getPermissionsByRole(membership.roleId);
        const hasPermission = permissions.some((permission) => permission.code === input.code);
        return hasPermission;
    }
}
