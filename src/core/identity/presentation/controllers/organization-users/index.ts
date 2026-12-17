import { Controller, Get, Param, Patch } from "@nestjs/common";
import {
    ApiBadRequestResponse,
    ApiForbiddenResponse,
    ApiInternalServerErrorResponse,
    ApiNoContentResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiTags,
    ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";

import { AUDIT_ACTION, AUDIT_RESOURCE } from "@/core/audit/api";
import { Audit } from "@/shared/audit";
import { CurrentUser } from "@/shared/auth";
import { Permissions } from "@/shared/authorization";
import { ApiContract, Response, RESPONSE_CODES } from "@/shared/http";
import { ZodValidationPipe } from "@/shared/zod";

import {
    ListOrganizationUsersUseCase,
    ReactivateOrganizationUserUseCase,
    SuspendOrganizationUserUseCase,
} from "../../../application/use-cases";
import {
    GetOrganizationUsersResultDto,
    ReactivateOrganizationUserParamsDto,
    SuspendOrganizationUserParamsDto,
} from "../../dto/organization-users";
import { ORGANIZATION_USER_MESSAGES } from "../../messages";
import {
    reactivateOrganizationUserParamsSchema,
    suspendOrganizationUserParamsSchema,
} from "../../schemas/organization-users";

@ApiTags("Organization Users")
@Controller()
export class OrganizationUserController {
    constructor(
        private readonly listOrganizationUsersUseCase: ListOrganizationUsersUseCase,
        private readonly reactivateOrganizationUserUseCase: ReactivateOrganizationUserUseCase,
        private readonly suspendOrganizationUserUseCase: SuspendOrganizationUserUseCase,
    ) {}

    @ApiOperation({
        summary: "List organization users",
        description: "Returns the list of organization users belonging to a tenant.",
    })
    @ApiContract(GetOrganizationUsersResultDto, { responseType: "array" })
    @ApiOkResponse({
        description: "Resources retrieved successfully.",
    })
    @ApiUnauthorizedResponse({
        description: "Unauthorized.",
    })
    @ApiForbiddenResponse({
        description: "Forbidden.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_LISTED,
        message: ORGANIZATION_USER_MESSAGES.LISTED,
    })
    @Permissions("USER_LIST")
    @Get("organization-users")
    public async list(): Promise<GetOrganizationUsersResultDto[]> {
        const organizationUsers = await this.listOrganizationUsersUseCase.execute();
        return organizationUsers.map((organizationUser) => ({
            id: organizationUser.id,
            firstName: organizationUser.firstName,
            lastName: organizationUser.lastName,
            email: organizationUser.email.value,
            status: organizationUser.status,
            isPlatformAdmin: organizationUser.isPlatformAdmin,
        }));
    }

    @ApiOperation({
        summary: "Suspend organization user",
        description: "Suspends an organization user.",
    })
    @ApiNoContentResponse({
        description: "Resource suspended.",
    })
    @ApiBadRequestResponse({
        description: "Validation failed.",
    })
    @ApiUnauthorizedResponse({
        description: "Unauthorized.",
    })
    @ApiForbiddenResponse({
        description: "Forbidden.",
    })
    @ApiNotFoundResponse({
        description: "Organization user not found.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_UPDATED,
        message: ORGANIZATION_USER_MESSAGES.SUSPENDED,
    })
    @Audit({ action: AUDIT_ACTION.USER_SUSPENDED, resource: AUDIT_RESOURCE.USER })
    @Throttle({ default: { limit: 20, ttl: 900000 } })
    @Permissions("USER_SUSPEND")
    @Patch("organization-users/:id/suspend")
    public async suspend(
        @CurrentUser("userId") actorUserId: string,
        @Param(new ZodValidationPipe(suspendOrganizationUserParamsSchema))
        params: SuspendOrganizationUserParamsDto,
    ): Promise<void> {
        await this.suspendOrganizationUserUseCase.execute({ actorUserId, targetUserId: params.id });
    }

    @ApiOperation({
        summary: "Reactivate organization user",
        description: "Reactivates a suspended organization user.",
    })
    @ApiNoContentResponse({
        description: "Resource reactivated.",
    })
    @ApiBadRequestResponse({
        description: "Validation failed.",
    })
    @ApiUnauthorizedResponse({
        description: "Unauthorized.",
    })
    @ApiForbiddenResponse({
        description: "Forbidden.",
    })
    @ApiNotFoundResponse({
        description: "Organization user not found.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_UPDATED,
        message: ORGANIZATION_USER_MESSAGES.REACTIVATED,
    })
    @Throttle({ default: { limit: 20, ttl: 900000 } })
    @Permissions("USER_REACTIVATE")
    @Patch("organization-users/:id/reactivate")
    public async reactivate(
        @Param(new ZodValidationPipe(reactivateOrganizationUserParamsSchema))
        params: ReactivateOrganizationUserParamsDto,
    ): Promise<void> {
        await this.reactivateOrganizationUserUseCase.execute(params.id);
    }
}
