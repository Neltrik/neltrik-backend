import { ApiProperty } from "@nestjs/swagger";

import { RESOURCE_STATUSES, type ResourceStatus } from "@/types/index";

export class GetTenantSubscriptionParamsDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the subscription.",
    })
    id!: string;
}

export class GetTenantSubscriptionResponseDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the subscription.",
    })
    id!: string;

    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440001",
        description: "Unique identifier of the tenant.",
    })
    tenantId!: string;

    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440002",
        description: "Unique identifier of the plan.",
    })
    planId!: string;

    @ApiProperty({
        example: "ACTIVE",
        description: "Status of the subscription (ACTIVE or SUSPENDED).",
        enum: RESOURCE_STATUSES,
    })
    status!: ResourceStatus;

    @ApiProperty({
        example: "2026-01-01T00:00:00.000Z",
        description: "Date when the subscription was activated.",
    })
    activatedAt!: Date;

    @ApiProperty({
        example: "2026-01-01T00:00:00.000Z",
        description: "Date when the subscription was created.",
    })
    createdAt!: Date;

    @ApiProperty({
        example: "2026-01-01T00:00:00.000Z",
        description: "Date when the subscription was last updated.",
    })
    updatedAt!: Date;
}
