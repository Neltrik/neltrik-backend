import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Query } from "@nestjs/common";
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

import {
    ChangeTenantSubscriptionPlanUseCase,
    CreateTenantSubscriptionUseCase,
    GetTenantSubscriptionUseCase,
    ListTenantSubscriptionsUseCase,
    ReactivateTenantSubscriptionUseCase,
    SuspendTenantSubscriptionUseCase,
} from "../../../application/use-cases";
import {
    ChangeTenantSubscriptionPlanParamsDto,
    ChangeTenantSubscriptionPlanRequestDto,
    ChangeTenantSubscriptionPlanResponseDto,
    CreateTenantSubscriptionRequestDto,
    CreateTenantSubscriptionResponseDto,
    GetTenantSubscriptionParamsDto,
    GetTenantSubscriptionResponseDto,
    ListTenantSubscriptionsQueryDto,
    ReactivateTenantSubscriptionParamsDto,
    ReactivateTenantSubscriptionResponseDto,
    SuspendTenantSubscriptionParamsDto,
    SuspendTenantSubscriptionResponseDto,
} from "../../dto";
import { TENANT_SUBSCRIPTION_MESSAGES } from "../../messages";
import {
    changeTenantSubscriptionPlanSchema,
    createTenantSubscriptionSchema,
    listTenantSubscriptionsQuerySchema,
    tenantSubscriptionIdParamsSchema,
} from "../../schemas";

@ApiTags("Tenant Subscriptions")
@Controller("tenant-subscriptions")
export class TenantSubscriptionController {
    constructor(
        private readonly changeTenantSubscriptionPlanUseCase: ChangeTenantSubscriptionPlanUseCase,
        private readonly createTenantSubscriptionUseCase: CreateTenantSubscriptionUseCase,
        private readonly getTenantSubscriptionUseCase: GetTenantSubscriptionUseCase,
        private readonly listTenantSubscriptionsUseCase: ListTenantSubscriptionsUseCase,
        private readonly reactivateTenantSubscriptionUseCase: ReactivateTenantSubscriptionUseCase,
        private readonly suspendTenantSubscriptionUseCase: SuspendTenantSubscriptionUseCase,
    ) {}

    @ApiOperation({
        summary: "Create tenant subscription",
        description: "Creates a new subscription for a tenant with a specific plan.",
    })
    @ApiContract(CreateTenantSubscriptionResponseDto)
    @ApiCreatedResponse({ description: "Resource created." })
    @ApiBadRequestResponse({ description: "Validation failed." })
    @ApiUnauthorizedResponse({ description: "Unauthorized." })
    @ApiForbiddenResponse({ description: "Forbidden." })
    @ApiNotFoundResponse({ description: "Plan not found." })
    @ApiConflictResponse({ description: "Tenant already has an active subscription." })
    @ApiInternalServerErrorResponse({ description: "Internal server error." })
    @Response({
        code: RESPONSE_CODES.RESOURCE_CREATED,
        message: TENANT_SUBSCRIPTION_MESSAGES.CREATED,
    })
    @Throttle({ default: { limit: 20, ttl: 900000 } })
    @Permissions("PLATFORM_TENANT_SUBSCRIPTION_CREATE")
    @Post()
    public async create(
        @Body(new ZodValidationPipe(createTenantSubscriptionSchema))
        body: CreateTenantSubscriptionRequestDto,
    ): Promise<CreateTenantSubscriptionResponseDto> {
        const output = await this.createTenantSubscriptionUseCase.execute({
            tenantId: body.tenantId,
            planId: body.planId,
        });
        return { id: output.id };
    }

    @ApiOperation({
        summary: "Get tenant subscription",
        description: "Gets a tenant subscription by its identifier.",
    })
    @ApiContract(GetTenantSubscriptionResponseDto)
    @ApiOkResponse({ description: "Resource found." })
    @ApiBadRequestResponse({ description: "Validation failed." })
    @ApiUnauthorizedResponse({ description: "Unauthorized." })
    @ApiForbiddenResponse({ description: "Forbidden." })
    @ApiNotFoundResponse({ description: "Tenant subscription not found." })
    @ApiInternalServerErrorResponse({ description: "Internal server error." })
    @Response({
        code: RESPONSE_CODES.RESOURCE_FOUND,
        message: TENANT_SUBSCRIPTION_MESSAGES.RETRIEVED,
    })
    @Permissions("PLATFORM_TENANT_SUBSCRIPTION_READ")
    @Get(":id")
    public async get(
        @Param(new ZodValidationPipe(tenantSubscriptionIdParamsSchema))
        params: GetTenantSubscriptionParamsDto,
    ): Promise<GetTenantSubscriptionResponseDto> {
        const output = await this.getTenantSubscriptionUseCase.execute(params.id);
        return {
            id: output.id,
            tenantId: output.tenantId,
            planId: output.planId,
            status: output.status,
            activatedAt: output.activatedAt,
            createdAt: output.createdAt,
            updatedAt: output.updatedAt,
        };
    }

    @ApiOperation({
        summary: "List tenant subscriptions",
        description: "Lists the subscriptions of a tenant with cursor pagination.",
    })
    @ApiContract(GetTenantSubscriptionResponseDto, { responseType: "array" })
    @ApiOkResponse({ description: "Resource found." })
    @ApiBadRequestResponse({ description: "Validation failed." })
    @ApiUnauthorizedResponse({ description: "Unauthorized." })
    @ApiForbiddenResponse({ description: "Forbidden." })
    @ApiInternalServerErrorResponse({ description: "Internal server error." })
    @Response({
        code: RESPONSE_CODES.RESOURCE_FOUND,
        message: TENANT_SUBSCRIPTION_MESSAGES.LISTED,
    })
    @Permissions("PLATFORM_TENANT_SUBSCRIPTION_LIST")
    @Get()
    public async list(
        @Query(new ZodValidationPipe(listTenantSubscriptionsQuerySchema))
        query: ListTenantSubscriptionsQueryDto,
    ): Promise<ResponsePayload<GetTenantSubscriptionResponseDto[]>> {
        const output = await this.listTenantSubscriptionsUseCase.execute({
            tenantId: query.tenantId,
            cursor: query.cursor,
            limit: query.limit,
        });
        return {
            data: output.subscriptions.map((subscription) => ({
                id: subscription.id,
                tenantId: subscription.tenantId,
                planId: subscription.planId,
                status: subscription.status,
                activatedAt: subscription.activatedAt,
                createdAt: subscription.createdAt,
                updatedAt: subscription.updatedAt,
            })),
            meta: output.meta,
        };
    }

    @ApiOperation({
        summary: "Suspend tenant subscription",
        description: "Suspends a tenant subscription (ACTIVE → SUSPENDED).",
    })
    @ApiContract(SuspendTenantSubscriptionResponseDto)
    @ApiOkResponse({ description: "Resource updated." })
    @ApiBadRequestResponse({ description: "Validation failed." })
    @ApiUnauthorizedResponse({ description: "Unauthorized." })
    @ApiForbiddenResponse({ description: "Forbidden." })
    @ApiNotFoundResponse({ description: "Tenant subscription not found." })
    @ApiConflictResponse({ description: "Tenant subscription already suspended." })
    @ApiInternalServerErrorResponse({ description: "Internal server error." })
    @Response({
        code: RESPONSE_CODES.RESOURCE_UPDATED,
        message: TENANT_SUBSCRIPTION_MESSAGES.SUSPENDED,
    })
    @Throttle({ default: { limit: 20, ttl: 900000 } })
    @Permissions("PLATFORM_TENANT_SUBSCRIPTION_SUSPEND")
    @HttpCode(HttpStatus.OK)
    @Patch(":id/suspend")
    public async suspend(
        @Param(new ZodValidationPipe(tenantSubscriptionIdParamsSchema))
        params: SuspendTenantSubscriptionParamsDto,
    ): Promise<SuspendTenantSubscriptionResponseDto> {
        const output = await this.suspendTenantSubscriptionUseCase.execute(params.id);
        return { id: output.id };
    }

    @ApiOperation({
        summary: "Reactivate tenant subscription",
        description: "Reactivates a tenant subscription (SUSPENDED → ACTIVE).",
    })
    @ApiContract(ReactivateTenantSubscriptionResponseDto)
    @ApiOkResponse({ description: "Resource updated." })
    @ApiBadRequestResponse({ description: "Validation failed." })
    @ApiUnauthorizedResponse({ description: "Unauthorized." })
    @ApiForbiddenResponse({ description: "Forbidden." })
    @ApiNotFoundResponse({ description: "Tenant subscription not found." })
    @ApiConflictResponse({ description: "Tenant subscription already active." })
    @ApiInternalServerErrorResponse({ description: "Internal server error." })
    @Response({
        code: RESPONSE_CODES.RESOURCE_UPDATED,
        message: TENANT_SUBSCRIPTION_MESSAGES.REACTIVATED,
    })
    @Throttle({ default: { limit: 20, ttl: 900000 } })
    @Permissions("PLATFORM_TENANT_SUBSCRIPTION_REACTIVATE")
    @HttpCode(HttpStatus.OK)
    @Patch(":id/reactivate")
    public async reactivate(
        @Param(new ZodValidationPipe(tenantSubscriptionIdParamsSchema))
        params: ReactivateTenantSubscriptionParamsDto,
    ): Promise<ReactivateTenantSubscriptionResponseDto> {
        const output = await this.reactivateTenantSubscriptionUseCase.execute(params.id);
        return { id: output.id };
    }

    @ApiOperation({
        summary: "Change tenant subscription plan",
        description: "Changes the plan of a tenant subscription (upgrade/downgrade).",
    })
    @ApiContract(ChangeTenantSubscriptionPlanResponseDto)
    @ApiOkResponse({ description: "Resource updated." })
    @ApiBadRequestResponse({ description: "Validation failed." })
    @ApiUnauthorizedResponse({ description: "Unauthorized." })
    @ApiForbiddenResponse({ description: "Forbidden." })
    @ApiNotFoundResponse({ description: "Tenant subscription or plan not found." })
    @ApiInternalServerErrorResponse({ description: "Internal server error." })
    @Response({
        code: RESPONSE_CODES.RESOURCE_UPDATED,
        message: TENANT_SUBSCRIPTION_MESSAGES.PLAN_CHANGED,
    })
    @Throttle({ default: { limit: 20, ttl: 900000 } })
    @Permissions("PLATFORM_TENANT_SUBSCRIPTION_UPDATE")
    @HttpCode(HttpStatus.OK)
    @Patch(":id/change-plan")
    public async changePlan(
        @Param(new ZodValidationPipe(tenantSubscriptionIdParamsSchema))
        params: ChangeTenantSubscriptionPlanParamsDto,
        @Body(new ZodValidationPipe(changeTenantSubscriptionPlanSchema))
        body: ChangeTenantSubscriptionPlanRequestDto,
    ): Promise<ChangeTenantSubscriptionPlanResponseDto> {
        const output = await this.changeTenantSubscriptionPlanUseCase.execute({
            id: params.id,
            planId: body.planId,
        });
        return { id: output.id };
    }
}
