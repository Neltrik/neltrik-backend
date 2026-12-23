export class RegisterCandidateResultDto {
    id!: string;
}

export class CreateCandidateRequestDto {
    name!: string;
    email!: string;
    phone?: string;
    cvFileId?: string;
}

export class DeleteCandidateResultDto {
    id!: string;
}
