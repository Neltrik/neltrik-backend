import { ApiProperty } from "@nestjs/swagger";

export class ChangeTenantSubscriptionPlanParamsDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the subscription.",
    })
    id!: string;
}

export class ChangeTenantSubscriptionPlanRequestDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440001",
        description: "Unique identifier of the new plan.",
    })
    planId!: string;
}

export class ChangeTenantSubscriptionPlanResponseDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the updated subscription.",
    })
    id!: string;
}
