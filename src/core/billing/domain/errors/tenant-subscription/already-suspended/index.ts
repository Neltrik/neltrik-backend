import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class TenantSubscriptionAlreadySuspendedError extends DomainError {
    constructor() {
        super(
            ERROR_MESSAGES.TENANT_SUBSCRIPTION_ALREADY_SUSPENDED,
            DOMAIN_ERROR_CODES.TENANT_SUBSCRIPTION_ALREADY_SUSPENDED,
        );
    }
}
