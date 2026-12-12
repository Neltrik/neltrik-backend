import { RESPONSE_CODES } from "@/shared/http";

import { DomainError } from "../../exceptions";

export class EmailLimitExceededError extends DomainError {
    constructor(message: string = "Maximum number of emails reached.") {
        super(message, RESPONSE_CODES.TOO_MANY_REQUESTS);
    }
}
