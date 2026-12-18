import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class InvalidNameError extends DomainError {
    constructor() {
        super(ERROR_MESSAGES.INVALID_NAME, DOMAIN_ERROR_CODES.INVALID_NAME);
    }
}
