import { ApiPropertyOptional } from "@nestjs/swagger";

export class UpdateCandidateDto {
    @ApiPropertyOptional({
        example: "John Doe",
    })
    name?: string;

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
}
