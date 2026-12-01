import { Body, Controller, Get, Headers, HttpStatus, Param, Post, Query } from "@nestjs/common";
import {
    ApiBadRequestResponse,
    ApiCreatedResponse,
    ApiForbiddenResponse,
    ApiInternalServerErrorResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiTags,
    ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";

import { CurrentUser, Public, SkipEmailVerification, SkipTenantState, SkipUserState } from "@/shared/auth";
import { Permissions, PublicPermission } from "@/shared/authorization";
import { ApiContract, Response, RESPONSE_CODES } from "@/shared/http";
import { ZodValidationPipe } from "@/shared/zod";

import {
    CreateInvitationUseCase,
    ListInvitationsByTenantUseCase,
    RevokeInvitationUseCase,
    ValidateInvitationUseCase,
} from "../../../application/use-cases";
import {
    CreateInvitationRequestDto,
    CreateInvitationResultDto,
    ListInvitationsResultDto,
    RevokeInvitationParamsDto,
    RevokeInvitationResultDto,
    ValidateInvitationQueryDto,
    ValidateInvitationResultDto,
} from "../../dto";
import { INVITATION_MESSAGES } from "../../messages";
import { createInvitationSchema, revokeInvitationParamsSchema, validateInvitationQuerySchema } from "../../schemas";

@ApiTags("Invitations")
@Controller("invitations")
export class InvitationController {
    constructor(
        private readonly createInvitationUseCase: CreateInvitationUseCase,
        private readonly validateInvitationUseCase: ValidateInvitationUseCase,
        private readonly revokeInvitationUseCase: RevokeInvitationUseCase,
        private readonly listInvitationsByTenantUseCase: ListInvitationsByTenantUseCase,
    ) {}

    @ApiOperation({
        summary: "Create invitation",
        description: "Creates a new invitation for a user to join a tenant.",
    })
    @ApiContract(CreateInvitationResultDto, { status: HttpStatus.CREATED })
    @ApiCreatedResponse({
        description: "Invitation created successfully.",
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
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_CREATED,
        message: INVITATION_MESSAGES.CREATED,
    })
    @Throttle({ default: { limit: 20, ttl: 900000 } })
    @Permissions("INVITATION_CREATE")
    @Post()
    public async create(
        @Headers("x-company-id") companyId: string,
        @CurrentUser("tenantId") tenantId: string,
        @Body(new ZodValidationPipe(createInvitationSchema))
        body: CreateInvitationRequestDto,
    ): Promise<CreateInvitationResultDto> {
        const result = await this.createInvitationUseCase.execute({
            tenantId,
            companyId,
            roleId: body.roleId,
            recipient: body.recipient,
            mechanism: body.mechanism,
        });
        return { invitationId: result.invitationId, magicLink: result.magicLink };
    }

    @ApiOperation({
        summary: "Validate invitation",
        description: "Validates if an invitation token is valid (without consuming it).",
    })
    @ApiContract(ValidateInvitationResultDto)
    @ApiOkResponse({
        description: "Invitation is valid.",
    })
    @ApiBadRequestResponse({
        description: "Validation failed.",
    })
    @ApiNotFoundResponse({
        description: "Invitation not found.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_FOUND,
        message: INVITATION_MESSAGES.VALIDATED,
    })
    @Throttle({ default: { limit: 10, ttl: 3600000 } })
    @Public()
    @SkipEmailVerification()
    @SkipUserState()
    @SkipTenantState()
    @PublicPermission()
    @Get("validate")
    public async validate(
        @Query(new ZodValidationPipe(validateInvitationQuerySchema))
        query: ValidateInvitationQueryDto,
    ): Promise<ValidateInvitationResultDto> {
        const result = await this.validateInvitationUseCase.execute(query.token);
        return {
            invitationId: result.invitationId,
            tenantId: result.tenantId,
            recipient: result.recipient,
        };
    }

    @ApiOperation({
        summary: "Revoke invitation",
        description: "Revokes a pending invitation.",
    })
    @ApiContract(RevokeInvitationResultDto)
    @ApiOkResponse({
        description: "Invitation revoked successfully.",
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
        description: "Invitation not found.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_UPDATED,
        message: INVITATION_MESSAGES.REVOKED,
    })
    @Throttle({ default: { limit: 20, ttl: 900000 } })
    @Permissions("INVITATION_REVOKE")
    @Get(":token/revoke")
    public async revoke(
        @Param(new ZodValidationPipe(revokeInvitationParamsSchema))
        params: RevokeInvitationParamsDto,
    ): Promise<RevokeInvitationResultDto> {
        const result = await this.revokeInvitationUseCase.execute(params.token);
        return {
            invitationId: result.invitationId,
            status: result.status,
            revokedAt: result.revokedAt,
        };
    }

    @ApiOperation({
        summary: "List invitations by tenant",
        description: "Lists all invitations for a specific tenant.",
    })
    @ApiContract(ListInvitationsResultDto)
    @ApiOkResponse({
        description: "Invitations retrieved successfully.",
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
        description: "Tenant not found.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_FOUND,
        message: INVITATION_MESSAGES.RETRIEVED,
    })
    @Permissions("INVITATION_LIST")
    @Get()
    public async listByTenant(@CurrentUser("tenantId") tenantId: string): Promise<ListInvitationsResultDto> {
        const invitations = await this.listInvitationsByTenantUseCase.execute(tenantId);
        return {
            items: invitations.map((invitation) => ({
                id: invitation.id,
                recipient: invitation.recipient.value,
                mechanism: invitation.mechanism,
                status: invitation.status,
                expiresAt: invitation.expirationDate.value,
                createdAt: invitation.createdAt,
                updatedAt: invitation.updatedAt,
                usedAt: invitation.usedAt,
                revokedAt: invitation.revokedAt,
                token: invitation.token.value,
            })),
        };
    }
}
