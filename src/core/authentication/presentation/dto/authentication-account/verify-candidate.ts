import { ApiProperty } from "@nestjs/swagger";

export class VerifyCandidateRegistrationDto {
    @ApiProperty({
        example: "juan.perez@empresa.com",
        description: "Email del candidato",
    })
    email!: string;

    @ApiProperty({
        example: "123456",
        description: "Código de verificación de 6 dígitos",
    })
    verificationCode!: string;
}
