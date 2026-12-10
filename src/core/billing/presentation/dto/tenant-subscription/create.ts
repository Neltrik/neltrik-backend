import { ApiProperty } from "@nestjs/swagger";

export class CreateTenantSubscriptionRequestDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the tenant.",
    })
    tenantId!: string;

    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440001",
        description: "Unique identifier of the plan.",
    })
    planId!: string;
}

export class CreateTenantSubscriptionResponseDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440002",
        description: "Unique identifier of the created subscription.",
    })
    id!: string;
}
