import type { JobPayload } from "@/shared/jobs";

export const CANDIDATE_DELETED_QUEUE = "candidate-events";
export const CANDIDATE_DELETED_JOB = "candidate-deleted";

export type CandidateDeletedJobPayload = JobPayload & {
    candidateId: string;
    cvFileId: string | null;
};
