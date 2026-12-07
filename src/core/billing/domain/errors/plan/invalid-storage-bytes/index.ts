import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class InvalidPlanStorageBytesError extends DomainError {
    constructor() {
        super(ERROR_MESSAGES.INVALID_PLAN_STORAGE_BYTES, DOMAIN_ERROR_CODES.INVALID_PLAN_STORAGE_BYTES);
    }
}
