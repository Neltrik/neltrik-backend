import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class InvalidTenantSubscriptionTenantIdError extends DomainError {
    constructor() {
        super(
            ERROR_MESSAGES.INVALID_TENANT_SUBSCRIPTION_TENANT_ID,
            DOMAIN_ERROR_CODES.INVALID_TENANT_SUBSCRIPTION_TENANT_ID,
        );
    }
}
