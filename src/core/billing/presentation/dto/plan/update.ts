import { ApiProperty } from "@nestjs/swagger";

import { PLAN_CODE, type PlanCode } from "../../../domain/types";

export class UpdatePlanParamsDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the plan to update (UUID format).",
    })
    id!: string;
}

export class UpdatePlanRequestDto {
    @ApiProperty({
        example: PLAN_CODE.PRO,
        description: `Semantic code of the plan (must be one of: ${Object.values(PLAN_CODE).join(",")}).`,
        required: false,
    })
    code?: PlanCode;

    @ApiProperty({
        example: "Pro Plan Updated",
        description: "Display name of the plan.",
        required: false,
    })
    name?: string;

    @ApiProperty({
        example: 21474836480,
        description: "Storage limit in bytes (null for unlimited).",
        required: false,
    })
    storageBytes?: number | undefined;

    @ApiProperty({
        example: 100,
        description: "Maximum number of users allowed (null for unlimited).",
        required: false,
    })
    maxUsers?: number | undefined;

    @ApiProperty({
        example: 2000,
        description: "Maximum number of emails per month (null for unlimited).",
        required: false,
    })
    emailsPerMonth?: number | undefined;

    @ApiProperty({
        example: true,
        description: "Whether this plan should be the default for new tenants.",
        required: false,
    })
    isDefault?: boolean | undefined;
}

export class UpdatePlanResponseDto {
    @ApiProperty({
        example: "uuid-of-plan",
        description: "Unique identifier of the updated plan.",
    })
    id!: string;
}
