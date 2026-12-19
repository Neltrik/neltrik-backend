import type { Email, Phone } from "../../value-objects";

export interface CandidateProps {
    id: string;
    name: string;
    email: Email;
    phone: Phone | null;
    cvFileId: string | null;
    version: number;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
}
