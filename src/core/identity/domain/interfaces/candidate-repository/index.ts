import { type Candidate } from "../../entities";
import { type Email } from "../../value-objects";

export abstract class CandidateRepository {
    abstract create(candidate: Candidate): Promise<Candidate>;
    abstract update(candidate: Candidate): Promise<void>;
    abstract get(id: string): Promise<Candidate | null>;
    abstract getByEmail(email: Email): Promise<Candidate | null>;
    abstract softDelete(candidateId: string): Promise<void>;
    abstract delete(userId: string): Promise<void>;
}
