import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class InvalidPhoneError extends DomainError {
    constructor() {
        super(ERROR_MESSAGES.INVALID_PHONE, DOMAIN_ERROR_CODES.INVALID_PHONE);
    }
}
