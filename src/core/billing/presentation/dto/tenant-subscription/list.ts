import { ApiProperty } from "@nestjs/swagger";

import { PaginationQueryDto } from "@/shared/pagination";

export class ListTenantSubscriptionsQueryDto extends PaginationQueryDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "Unique identifier of the tenant.",
    })
    tenantId!: string;
}
