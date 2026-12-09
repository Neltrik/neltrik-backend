import { Body, Controller, Get, Param, Patch, Post, Query } from "@nestjs/common";
import {
    ApiBadRequestResponse,
    ApiConflictResponse,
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

import { Permissions } from "@/shared/authorization";
import { ApiContract, Response, RESPONSE_CODES } from "@/shared/http";
import { ResponsePayload } from "@/shared/pagination";
import { ZodValidationPipe } from "@/shared/zod";

import { CreatePlanUseCase, GetPlanUseCase, ListPlansUseCase, UpdatePlanUseCase } from "../../../application/use-cases";
import {
    CreatePlanRequestDto,
    CreatePlanResponseDto,
    GetPlanParamsDto,
    GetPlanResponseDto,
    ListPlansQueryDto,
    UpdatePlanParamsDto,
    UpdatePlanRequestDto,
    UpdatePlanResponseDto,
} from "../../dto";
import { PLAN_MESSAGES } from "../../messages";
import { createPlanSchema, listPlansQuerySchema, planIdParamsSchema, updatePlanSchema } from "../../schemas";

@ApiTags("Plans")
@Controller("plans")
export class PlanController {
    constructor(
        private readonly createPlanUseCase: CreatePlanUseCase,
        private readonly getPlanUseCase: GetPlanUseCase,
        private readonly listPlansUseCase: ListPlansUseCase,
        private readonly updatePlanUseCase: UpdatePlanUseCase,
    ) {}

    @ApiOperation({
        summary: "Create plan",
        description: "Creates a new plan in the catalog.",
    })
    @ApiContract(CreatePlanResponseDto)
    @ApiCreatedResponse({ description: "Resource created." })
    @ApiBadRequestResponse({ description: "Validation failed." })
    @ApiUnauthorizedResponse({ description: "Unauthorized." })
    @ApiForbiddenResponse({ description: "Forbidden." })
    @ApiConflictResponse({ description: "Plan code already exists." })
    @ApiInternalServerErrorResponse({ description: "Internal server error." })
    @Response({ code: RESPONSE_CODES.RESOURCE_CREATED, message: PLAN_MESSAGES.CREATED })
    @Throttle({ default: { limit: 20, ttl: 900000 } })
    @Permissions("PLATFORM_PLAN_CREATE")
    @Post()
    public async create(
        @Body(new ZodValidationPipe(createPlanSchema)) body: CreatePlanRequestDto,
    ): Promise<CreatePlanResponseDto> {
        const output = await this.createPlanUseCase.execute({
            code: body.code,
            name: body.name,
            storageBytes: body.storageBytes,
            maxUsers: body.maxUsers,
            emailsPerMonth: body.emailsPerMonth,
        });
        return { id: output.id };
    }

    @ApiOperation({
        summary: "Get plan",
        description: "Gets a plan by its identifier.",
    })
    @ApiContract(GetPlanResponseDto)
    @ApiOkResponse({ description: "Resource found." })
    @ApiBadRequestResponse({ description: "Validation failed." })
    @ApiUnauthorizedResponse({ description: "Unauthorized." })
    @ApiForbiddenResponse({ description: "Forbidden." })
    @ApiNotFoundResponse({ description: "Plan not found." })
    @ApiInternalServerErrorResponse({ description: "Internal server error." })
    @Response({ code: RESPONSE_CODES.RESOURCE_FOUND, message: PLAN_MESSAGES.RETRIEVED })
    @Permissions("PLATFORM_PLAN_READ")
    @Get(":id")
    public async get(
        @Param(new ZodValidationPipe(planIdParamsSchema)) params: GetPlanParamsDto,
    ): Promise<GetPlanResponseDto> {
        const output = await this.getPlanUseCase.execute(params.id);
        return {
            id: output.id,
            code: output.code,
            name: output.name,
            storageBytes: output.storageBytes,
            maxUsers: output.maxUsers,
            emailsPerMonth: output.emailsPerMonth,
            isDefault: output.isDefault,
            createdAt: output.createdAt,
            updatedAt: output.updatedAt,
        };
    }

    @ApiOperation({
        summary: "List plans",
        description: "Lists all available plans with cursor pagination.",
    })
    @ApiContract(GetPlanResponseDto, { responseType: "array" })
    @ApiOkResponse({ description: "Resource found." })
    @ApiBadRequestResponse({ description: "Validation failed." })
    @ApiUnauthorizedResponse({ description: "Unauthorized." })
    @ApiForbiddenResponse({ description: "Forbidden." })
    @ApiInternalServerErrorResponse({ description: "Internal server error." })
    @Response({ code: RESPONSE_CODES.RESOURCE_FOUND, message: PLAN_MESSAGES.LISTED })
    @Permissions("PLATFORM_PLAN_LIST")
    @Get()
    public async list(
        @Query(new ZodValidationPipe(listPlansQuerySchema)) query: ListPlansQueryDto,
    ): Promise<ResponsePayload<GetPlanResponseDto[]>> {
        const output = await this.listPlansUseCase.execute({
            cursor: query.cursor,
            limit: query.limit,
        });
        return {
            data: output.plans.map((plan) => ({
                id: plan.id,
                code: plan.code,
                name: plan.name,
                storageBytes: plan.storageBytes,
                maxUsers: plan.maxUsers,
                emailsPerMonth: plan.emailsPerMonth,
                isDefault: plan.isDefault,
                createdAt: plan.createdAt,
                updatedAt: plan.updatedAt,
            })),
            meta: output.meta,
        };
    }

    @ApiOperation({
        summary: "Update plan",
        description: "Updates an existing plan.",
    })
    @ApiContract(UpdatePlanResponseDto)
    @ApiOkResponse({ description: "Resource updated." })
    @ApiBadRequestResponse({ description: "Validation failed." })
    @ApiUnauthorizedResponse({ description: "Unauthorized." })
    @ApiForbiddenResponse({ description: "Forbidden." })
    @ApiNotFoundResponse({ description: "Plan not found." })
    @ApiConflictResponse({ description: "Plan code already exists." })
    @ApiInternalServerErrorResponse({ description: "Internal server error." })
    @Response({ code: RESPONSE_CODES.RESOURCE_UPDATED, message: PLAN_MESSAGES.UPDATED })
    @Throttle({ default: { limit: 20, ttl: 900000 } })
    @Permissions("PLATFORM_PLAN_UPDATE")
    @Patch(":id")
    public async update(
        @Param(new ZodValidationPipe(planIdParamsSchema)) params: UpdatePlanParamsDto,
        @Body(new ZodValidationPipe(updatePlanSchema)) body: UpdatePlanRequestDto,
    ): Promise<UpdatePlanResponseDto> {
        const output = await this.updatePlanUseCase.execute({
            id: params.id,
            code: body.code,
            name: body.name,
            storageBytes: body.storageBytes,
            maxUsers: body.maxUsers,
            emailsPerMonth: body.emailsPerMonth,
            isDefault: body.isDefault,
        });
        return { id: output.id };
    }
}
