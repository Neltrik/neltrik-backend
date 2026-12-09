import { ApiProperty } from "@nestjs/swagger";

import { PLAN_CODE, type PlanCode } from "../../../domain/types";

export class CreatePlanRequestDto {
    @ApiProperty({
        example: PLAN_CODE.PRO,
        description: `Semantic code of the plan (must be one of: ${Object.values(PLAN_CODE).join(",")}).`,
    })
    code!: PlanCode;

    @ApiProperty({
        example: "Pro Plan",
        description: "Display name of the plan.",
    })
    name!: string;

    @ApiProperty({
        example: 10737418240,
        description: "Storage limit in bytes (null for unlimited).",
        required: false,
    })
    storageBytes?: number | undefined;

    @ApiProperty({
        example: 50,
        description: "Maximum number of users allowed (null for unlimited).",
        required: false,
    })
    maxUsers?: number | undefined;

    @ApiProperty({
        example: 1000,
        description: "Maximum number of emails per month (null for unlimited).",
        required: false,
    })
    emailsPerMonth?: number | undefined;
}

export class CreatePlanResponseDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the created plan.",
    })
    id!: string;
}
