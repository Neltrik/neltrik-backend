export interface GetCandidateOutput {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    cvFileId: string | null;
    createdAt: Date;
    updatedAt: Date;
}
