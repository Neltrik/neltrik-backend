import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class CandidateAlreadyDeletedError extends DomainError {
    constructor() {
        super(ERROR_MESSAGES.CANDIDATE_ALREADY_DELETED, DOMAIN_ERROR_CODES.CANDIDATE_ALREADY_DELETED);
    }
}
