import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class GetCandidateParamsDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
    })
    id!: string;
}

export class GetCandidateResultDto {
    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
    })
    id!: string;

    @ApiProperty({
        example: "John Doe",
    })
    name!: string;

    @ApiProperty({
        example: "john@example.com",
    })
    email!: string;

    @ApiPropertyOptional({
        example: "+57 300 123 4567",
        nullable: true,
    })
    phone?: string | null;

    @ApiPropertyOptional({
        example: "550e8400-e29b-41d4-a716-446655440000",
        nullable: true,
    })
    cvFileId?: string | null;

    @ApiProperty({
        example: "2023-10-27T10:00:00.000Z",
    })
    createdAt!: Date;

    @ApiProperty({
        example: "2023-10-27T10:00:00.000Z",
    })
    updatedAt!: Date;
}
