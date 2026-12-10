import { ApiProperty } from "@nestjs/swagger";

export class ReactivateTenantSubscriptionParamsDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the subscription to reactivate.",
    })
    id!: string;
}

export class ReactivateTenantSubscriptionResponseDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the reactivated subscription.",
    })
    id!: string;
}
