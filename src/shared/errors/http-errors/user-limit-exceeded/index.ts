import { RESPONSE_CODES } from "@/shared/http";

import { DomainError } from "../../exceptions";

export class UserLimitExceededError extends DomainError {
    constructor(message: string = "Maximum number of users reached.") {
        super(message, RESPONSE_CODES.TOO_MANY_REQUESTS);
    }
}
