import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class InvalidPlanNameError extends DomainError {
    constructor() {
        super(ERROR_MESSAGES.INVALID_PLAN_NAME, DOMAIN_ERROR_CODES.INVALID_PLAN_NAME);
    }
}
