import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class PlanCodeAlreadyExistsError extends DomainError {
    constructor() {
        super(ERROR_MESSAGES.PLAN_CODE_ALREADY_EXISTS, DOMAIN_ERROR_CODES.PLAN_CODE_ALREADY_EXISTS);
    }
}
