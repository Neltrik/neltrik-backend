import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class TenantSubscriptionAlreadyActiveError extends DomainError {
    constructor() {
        super(ERROR_MESSAGES.TENANT_SUBSCRIPTION_ALREADY_ACTIVE, DOMAIN_ERROR_CODES.TENANT_SUBSCRIPTION_ALREADY_ACTIVE);
    }
}
