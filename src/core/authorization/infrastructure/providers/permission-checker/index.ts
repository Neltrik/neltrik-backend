import { Injectable } from "@nestjs/common";

import { PermissionChecker } from "@/shared/authorization";

import { MembershipHasPermissionUseCase } from "../../../application/use-cases";

@Injectable()
export class PermissionCheckerProvider extends PermissionChecker {
    constructor(private readonly membershipHasPermissionUseCase: MembershipHasPermissionUseCase) {
        super();
    }

    public async hasPermission(companyId: string, userId: string, permission: string): Promise<boolean> {
        const hasPermission = await this.membershipHasPermissionUseCase.execute({
            companyId,
            userId,
            code: permission,
        });
        return hasPermission;
    }
}
