export interface CreateCandidateOhsInput {
    name: string;
    email: string;
    phone?: string | null;
    cvFileId?: string | null;
}
