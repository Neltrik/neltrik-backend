export abstract class CandidateApi {
    public abstract validateEmailAvailability(email: string): Promise<void>;
}
