import type { CreateCandidateRequestDto, DeleteCandidateResultDto, RegisterCandidateResultDto } from "./result.dto";

export abstract class CandidateApi {
    public abstract create(input: CreateCandidateRequestDto): Promise<RegisterCandidateResultDto>;
    public abstract delete(id: string): Promise<DeleteCandidateResultDto>;
    public abstract validateEmailAvailability(email: string): Promise<void>;
}
