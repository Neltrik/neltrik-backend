import { ApiProperty } from "@nestjs/swagger";

export class SuspendTenantSubscriptionParamsDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the subscription to suspend.",
    })
    id!: string;
}

export class SuspendTenantSubscriptionResponseDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the suspended subscription.",
    })
    id!: string;
}
