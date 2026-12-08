import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class PlanNotFoundError extends DomainError {
    constructor() {
        super(ERROR_MESSAGES.PLAN_NOT_FOUND, DOMAIN_ERROR_CODES.PLAN_NOT_FOUND);
    }
}
