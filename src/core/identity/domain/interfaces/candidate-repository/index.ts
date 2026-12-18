import { type Candidate } from "../../entities";
import { type Email } from "../../value-objects";

export abstract class CandidateRepository {
    abstract create(candidate: Candidate): Promise<void>;
    abstract update(candidate: Candidate): Promise<void>;
    abstract get(id: string): Promise<Candidate | null>;
    abstract getByEmail(email: Email): Promise<Candidate | null>;
    abstract existsByEmail(email: Email): Promise<boolean>;
    abstract softDelete(candidateId: string): Promise<void>;
}
