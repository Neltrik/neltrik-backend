import { Body, Controller, Delete, Get, Param, Patch } from "@nestjs/common";
import {
    ApiBadRequestResponse,
    ApiConflictResponse,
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

import { CurrentUser } from "@/shared/auth";
import { Permissions } from "@/shared/authorization";
import { ApiContract, Response, RESPONSE_CODES } from "@/shared/http";
import { ZodValidationPipe } from "@/shared/zod";

import {
    GetCandidateUseCase,
    SoftDeleteCandidateUseCase,
    UpdateCandidateUseCase,
} from "../../../application/use-cases";
import { GetCandidateParamsDto, GetCandidateResultDto, UpdateCandidateDto } from "../../dto";
import { CANDIDATE_MESSAGES } from "../../messages";
import { getCandidateParamsSchema, updateCandidateBodySchema } from "../../schemas";

@ApiTags("Candidates")
@Controller()
export class CandidateController {
    constructor(
        private readonly getCandidateUseCase: GetCandidateUseCase,
        private readonly softDeleteCandidateUseCase: SoftDeleteCandidateUseCase,
        private readonly updateCandidateUseCase: UpdateCandidateUseCase,
    ) {}

    @ApiOperation({
        summary: "Get candidate",
        description: "Returns a candidate by ID.",
    })
    @ApiContract(GetCandidateResultDto)
    @ApiOkResponse({
        description: "Resource retrieved successfully.",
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
        description: "Candidate not found.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_FOUND,
        message: CANDIDATE_MESSAGES.RETRIEVED,
    })
    @Permissions("CANDIDATE_READ")
    @Get("candidates/:id")
    public async get(
        @Param(new ZodValidationPipe(getCandidateParamsSchema))
        params: GetCandidateParamsDto,
    ): Promise<GetCandidateResultDto> {
        const candidate = await this.getCandidateUseCase.execute(params.id);
        return {
            id: candidate.id,
            name: candidate.name,
            email: candidate.email,
            phone: candidate.phone,
            cvFileId: candidate.cvFileId,
            createdAt: candidate.createdAt,
            updatedAt: candidate.updatedAt,
        };
    }

    @ApiOperation({
        summary: "Update my candidate profile",
        description: "Updates the authenticated user's candidate profile partially.",
    })
    @ApiNoContentResponse({
        description: "Resource updated.",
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
        description: "Candidate not found.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_UPDATED,
        message: CANDIDATE_MESSAGES.UPDATED,
    })
    @Throttle({ default: { limit: 20, ttl: 900000 } })
    @Permissions("CANDIDATE_UPDATE")
    @Patch("candidates/me")
    public async updateMe(
        @CurrentUser("userId") userId: string,
        @Body(new ZodValidationPipe(updateCandidateBodySchema))
        body: UpdateCandidateDto,
    ): Promise<void> {
        await this.updateCandidateUseCase.execute({ candidateId: userId, ...body });
    }

    @ApiOperation({
        summary: "Delete my candidate profile",
        description: "Soft deletes the authenticated user's candidate profile.",
    })
    @ApiNoContentResponse({
        description: "Resource deleted.",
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
        description: "Candidate not found.",
    })
    @ApiConflictResponse({
        description: "Candidate already deleted.",
    })
    @ApiInternalServerErrorResponse({
        description: "Internal server error.",
    })
    @Response({
        code: RESPONSE_CODES.RESOURCE_DELETED,
        message: CANDIDATE_MESSAGES.DELETED,
    })
    @Throttle({ default: { limit: 5, ttl: 900000 } })
    @Permissions("CANDIDATE_DELETE")
    @Delete("candidates/me")
    public async deleteMe(@CurrentUser("userId") userId: string): Promise<void> {
        await this.softDeleteCandidateUseCase.execute(userId);
    }
}
