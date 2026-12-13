import { RESPONSE_CODES } from "@/shared/http";

import { DomainError } from "../../exceptions";

export class StorageLimitExceededError extends DomainError {
    constructor(message: string = "Storage limit exceeded.") {
        super(message, RESPONSE_CODES.TOO_MANY_REQUESTS);
    }
}
