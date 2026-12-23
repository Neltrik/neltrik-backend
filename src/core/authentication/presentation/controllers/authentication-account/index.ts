import { Body, Controller, Get, HttpStatus, Post, Query } from "@nestjs/common";
import {
    ApiBadRequestResponse,
    ApiConflictResponse,
    ApiCreatedResponse,
    ApiGoneResponse,
    ApiInternalServerErrorResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiTags,
    ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";

import { Public, SkipEmailVerification, SkipTenantState, SkipUserState } from "@/shared/auth";
import { Permissions, PublicPermission } from "@/shared/authorization";
import { ApiContract, Response, RESPONSE_CODES } from "@/shared/http";
import { ZodValidationPipe } from "@/shared/zod";

import {
    GetAccountByEmailUseCase,
    GetAccountByUserIdUseCase,
    RegisterOrganizationUserUseCase,
    RequestCandidateRegistrationUseCase,
    VerifyCandidateRegistrationUseCase,
} from "../../../application/use-cases";
import { type AuthenticationAccount } from "../../../domain/entities";
import {
    GetAccountQueryDto,
    GetAccountResponseDto,
    RegisterAccountRequestDto,
    RegisterAccountResultDto,
    RequestCandidateRegistrationDto,
    VerifyCandidateRegistrationDto,
} from "../../dto";
import { ACCOUNT_MESSAGES } from "../../messages";
import {
    getAccountQuerySchema,
    registerAccountSchema,
    requestCandidateRegistrationSchema,
    verifyCandidateRegistrationSchema,
} from "../../schemas";

@ApiTags("Accounts")
@Controller("auth")
export class AccountController {
    constructor(
        private readonly getAccountByEmailUseCase: GetAccountByEmailUseCase,
        private readonly getAccountByUserIdUseCase: GetAccountByUserIdUseCase,
        private readonly registerOrganizationUserUseCase: RegisterOrganizationUserUseCase,
        private readonly requestCandidateRegistrationUseCase: RequestCandidateRegistrationUseCase,
        private readonly verifyCandidateRegistrationUseCase: VerifyCandidateRegistrationUseCase,
    ) {}

    @ApiOperation({
        summary: "Register account",
        description: "Creates a new authentication account for a user.",
    })
    @ApiContract(RegisterAccountResultDto, {
        status: HttpStatus.CREATED,
    })
    @ApiCreatedResponse({
        description: "Account registered successfully.",
    })
    @ApiBadRequestResponse({
        description: "Validation failed.",
    })
    @ApiUnauthorizedResponse({
        description: "Unauthorized.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_CREATED,
        message: ACCOUNT_MESSAGES.CREATED,
    })
    @Throttle({ default: { limit: 10, ttl: 3600000 } })
    @Public()
    @SkipEmailVerification()
    @SkipUserState()
    @SkipTenantState()
    @PublicPermission()
    @Post("accounts")
    public async register(
        @Body(new ZodValidationPipe(registerAccountSchema))
        body: RegisterAccountRequestDto,
    ): Promise<RegisterAccountResultDto> {
        const result = await this.registerOrganizationUserUseCase.execute({
            invitationToken: body.invitationToken,
            provider: body.provider,
            email: body.email,
            credentials: { password: body.password },
            firstName: body.firstName,
            lastName: body.lastName,
        });
        return { accountId: result.accountId };
    }

    @ApiOperation({
        summary: "Get account",
        description: "Retrieves an authentication account by userId or email.",
    })
    @ApiContract(GetAccountResponseDto)
    @ApiOkResponse({
        description: "Account retrieved successfully.",
    })
    @ApiBadRequestResponse({
        description: "Validation failed.",
    })
    @ApiUnauthorizedResponse({
        description: "Unauthorized.",
    })
    @ApiNotFoundResponse({
        description: "Account not found.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_FOUND,
        message: ACCOUNT_MESSAGES.RETRIEVED,
    })
    @Permissions("ACCOUNT_VIEW")
    @Get("accounts")
    public async getAccount(
        @Query(new ZodValidationPipe(getAccountQuerySchema))
        query: GetAccountQueryDto,
    ): Promise<GetAccountResponseDto> {
        let account: AuthenticationAccount;
        if (query.userId) {
            account = await this.getAccountByUserIdUseCase.execute(query.userId);
        } else {
            account = await this.getAccountByEmailUseCase.execute(query.email!);
        }
        return {
            id: account.id,
            userId: account.userId,
            provider: account.provider,
            email: account.email,
            emailVerified: account.emailVerified,
            createdAt: account.createdAt,
            updatedAt: account.updatedAt,
        };
    }

    @ApiOperation({
        summary: "Request candidate registration",
        description:
            "Initiates the candidate registration process by validating email availability, storing pending data in Redis with a 15-minute TTL, and sending a verification code to the candidate's email.",
    })
    @ApiContract(RegisterAccountResultDto, {
        status: HttpStatus.CREATED,
    })
    @ApiCreatedResponse({
        description: "Registration initiated successfully. Verification code sent to email.",
    })
    @ApiBadRequestResponse({
        description: "Validation failed.",
    })
    @ApiConflictResponse({
        description: "Email already in use.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_CREATED,
        message: ACCOUNT_MESSAGES.CREATED,
    })
    @Throttle({ default: { limit: 5, ttl: 3600000 } })
    @Public()
    @SkipEmailVerification()
    @SkipUserState()
    @SkipTenantState()
    @PublicPermission()
    @Post("candidates")
    public async requestCandidateRegistration(
        @Body(new ZodValidationPipe(requestCandidateRegistrationSchema))
        body: RequestCandidateRegistrationDto,
    ): Promise<void> {
        await this.requestCandidateRegistrationUseCase.execute({
            email: body.email,
            password: body.password,
            firstName: body.firstName,
            lastName: body.lastName,
            ...(body.phone !== undefined && { phone: body.phone }),
        });
    }

    @ApiOperation({
        summary: "Verify candidate registration",
        description:
            "Verifies the registration code and completes the candidate registration by creating the candidate and authentication account.",
    })
    @ApiContract(RegisterAccountResultDto, {
        status: HttpStatus.CREATED,
    })
    @ApiCreatedResponse({
        description: "Candidate registered and verified successfully.",
    })
    @ApiBadRequestResponse({
        description: "Validation failed.",
    })
    @ApiGoneResponse({
        description: "Verification code expired.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_CREATED,
        message: ACCOUNT_MESSAGES.CREATED,
    })
    @Throttle({ default: { limit: 10, ttl: 3600000 } })
    @Public()
    @SkipEmailVerification()
    @SkipUserState()
    @SkipTenantState()
    @PublicPermission()
    @Post("candidates/verify")
    public async verifyCandidateRegistration(
        @Body(new ZodValidationPipe(verifyCandidateRegistrationSchema))
        body: VerifyCandidateRegistrationDto,
    ): Promise<void> {
        await this.verifyCandidateRegistrationUseCase.execute({
            email: body.email,
            verificationCode: body.verificationCode,
        });
    }
}
