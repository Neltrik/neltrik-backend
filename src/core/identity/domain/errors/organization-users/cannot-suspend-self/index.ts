import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class CannotSuspendSelfError extends DomainError {
    constructor() {
        super(ERROR_MESSAGES.CANNOT_SUSPEND_SELF, DOMAIN_ERROR_CODES.CANNOT_SUSPEND_SELF);
    }
}
