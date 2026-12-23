import { ApiProperty } from "@nestjs/swagger";

export class RequestCandidateRegistrationDto {
    @ApiProperty({
        example: "juan.perez@empresa.com",
        description: "Email del candidato",
    })
    email!: string;

    @ApiProperty({
        example: "MiPasswordSeguro123",
        description: "Contraseña del candidato",
    })
    password!: string;

    @ApiProperty({
        example: "Juan",
        description: "Nombre del candidato",
    })
    firstName!: string;

    @ApiProperty({
        example: "Perez",
        description: "Apellido del candidato",
    })
    lastName!: string;

    @ApiProperty({
        example: "+573001234567",
        description: "Número de teléfono del candidato",
        required: false,
    })
    phone?: string;
}
