import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class InvalidVerificationCodeError extends DomainError {
    constructor() {
        super(ERROR_MESSAGES.INVALID_VERIFICATION_CODE, DOMAIN_ERROR_CODES.INVALID_VERIFICATION_CODE);
    }
}
