import { DomainError } from "@/shared/errors";

import { DOMAIN_ERROR_CODES, ERROR_MESSAGES } from "../../messages";

export class InvalidTenantSubscriptionPlanIdError extends DomainError {
    constructor() {
        super(
            ERROR_MESSAGES.INVALID_TENANT_SUBSCRIPTION_PLAN_ID,
            DOMAIN_ERROR_CODES.INVALID_TENANT_SUBSCRIPTION_PLAN_ID,
        );
    }
}
