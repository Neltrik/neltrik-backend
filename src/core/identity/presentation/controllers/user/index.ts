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

import { ListUsersUseCase, ReactivateUserUseCase, SuspendUserUseCase } from "../../../application/use-cases";
import { GetUsersResultDto, ReactivateUserParamsDto, SuspendUserParamsDto } from "../../dto/user";
import { USER_MESSAGES } from "../../messages";
import { reactivateUserParamsSchema, suspendUserParamsSchema } from "../../schemas";

@ApiTags("Users")
@Controller()
export class UserController {
    constructor(
        private readonly listUsersUseCase: ListUsersUseCase,
        private readonly reactivateUserUseCase: ReactivateUserUseCase,
        private readonly suspendUserUseCase: SuspendUserUseCase,
    ) {}

    @ApiOperation({
        summary: "List users",
        description: "Returns the list of users belonging to a tenant.",
    })
    @ApiContract(GetUsersResultDto, { responseType: "array" })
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
        message: USER_MESSAGES.LISTED,
    })
    @Permissions("USER_LIST")
    @Get("users")
    public async list(): Promise<GetUsersResultDto[]> {
        const users = await this.listUsersUseCase.execute();
        return users.map((user) => ({
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email.value,
            status: user.status,
            isPlatformAdmin: user.isPlatformAdmin,
        }));
    }

    @ApiOperation({
        summary: "Suspend user",
        description: "Suspends a user.",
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
        description: "User not found.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_UPDATED,
        message: USER_MESSAGES.SUSPENDED,
    })
    @Audit({ action: AUDIT_ACTION.USER_SUSPENDED, resource: AUDIT_RESOURCE.USER })
    @Throttle({ default: { limit: 20, ttl: 900000 } })
    @Permissions("USER_SUSPEND")
    @Patch("users/:id/suspend")
    public async suspend(
        @CurrentUser("userId") actorUserId: string,
        @Param(new ZodValidationPipe(suspendUserParamsSchema))
        params: SuspendUserParamsDto,
    ): Promise<void> {
        await this.suspendUserUseCase.execute({ actorUserId, targetUserId: params.id });
    }

    @ApiOperation({
        summary: "Reactivate user",
        description: "Reactivates a suspended user.",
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
        description: "User not found.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_UPDATED,
        message: USER_MESSAGES.REACTIVATED,
    })
    @Throttle({ default: { limit: 20, ttl: 900000 } })
    @Permissions("USER_REACTIVATE")
    @Patch("users/:id/reactivate")
    public async reactivate(
        @Param(new ZodValidationPipe(reactivateUserParamsSchema))
        params: ReactivateUserParamsDto,
    ): Promise<void> {
        await this.reactivateUserUseCase.execute(params.id);
    }
}
