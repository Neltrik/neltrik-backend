import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class InvalidPlanMaxUsersError extends DomainError {
    constructor() {
        super(ERROR_MESSAGES.INVALID_PLAN_MAX_USERS, DOMAIN_ERROR_CODES.INVALID_PLAN_MAX_USERS);
    }
}
