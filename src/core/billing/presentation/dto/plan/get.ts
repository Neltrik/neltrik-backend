import { ApiProperty } from "@nestjs/swagger";

import { PLAN_CODE } from "../../../domain/types";

export class GetPlanParamsDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the plan (UUID format).",
    })
    id!: string;
}

export class GetPlanResponseDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the plan.",
    })
    id!: string;

    @ApiProperty({
        example: PLAN_CODE.PRO,
        description: "Semantic code of the plan.",
    })
    code!: string;

    @ApiProperty({
        example: "Pro Plan",
        description: "Display name of the plan.",
    })
    name!: string;

    @ApiProperty({
        example: 10737418240,
        description: "Storage limit in bytes (null for unlimited).",
        nullable: true,
    })
    storageBytes!: number | null;

    @ApiProperty({
        example: 50,
        description: "Maximum number of users allowed (null for unlimited).",
        nullable: true,
    })
    maxUsers!: number | null;

    @ApiProperty({
        example: 1000,
        description: "Maximum number of emails per month (null for unlimited).",
        nullable: true,
    })
    emailsPerMonth!: number | null;

    @ApiProperty({
        example: false,
        description: "Whether this is the default plan for new tenants.",
    })
    isDefault!: boolean;

    @ApiProperty({
        example: "2026-12-08T10:00:00Z",
        description: "Creation timestamp.",
    })
    createdAt!: Date;

    @ApiProperty({
        example: "2026-12-08T10:00:00Z",
        description: "Last update timestamp.",
    })
    updatedAt!: Date;
}
