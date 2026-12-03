import { ApiProperty } from "@nestjs/swagger";

export class UserHasPermissionQueryDto {
    @ApiProperty({
        example: "TENANT_LIST",
        description: "Código del permiso a verificar.",
    })
    code!: string;

    @ApiProperty({
        example: "550e8400-e29b-41d4-a716-446655440000",
        description: "ID del usuario en Identity",
    })
    userId!: string;
}

export class UserHasPermissionResponseDto {
    @ApiProperty({
        example: true,
        description: "Indica si el usuario tiene el permiso.",
    })
    hasPermission!: boolean;
}
