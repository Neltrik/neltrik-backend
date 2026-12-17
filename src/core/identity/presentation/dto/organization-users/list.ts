import { ApiProperty } from "@nestjs/swagger";

import { RESOURCE_STATUS, type ResourceStatus } from "@/types/index";

export class GetOrganizationUsersResultDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
    })
    id!: string;

    @ApiProperty({
        example: "John",
    })
    firstName!: string;

    @ApiProperty({
        example: "Doe",
    })
    lastName!: string;

    @ApiProperty({
        example: "john@company.com",
    })
    email!: string;

    @ApiProperty({
        enum: RESOURCE_STATUS,
        example: RESOURCE_STATUS.ACTIVE,
    })
    status!: ResourceStatus;

    @ApiProperty({
        example: false,
    })
    isPlatformAdmin!: boolean;
}
