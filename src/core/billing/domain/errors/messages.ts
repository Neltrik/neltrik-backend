export const ERROR_MESSAGES = {
    INVALID_PLAN_CODE: "The plan code is invalid.",
    INVALID_PLAN_EMAILS_PER_MONTH: "The plan emails per month value is invalid.",
    INVALID_PLAN_MAX_USERS: "The plan max users value is invalid.",
    INVALID_PLAN_NAME: "The plan name is invalid.",
    INVALID_PLAN_STORAGE_BYTES: "The plan storage bytes value is invalid.",
    PLAN_CODE_ALREADY_EXISTS: "The plan code already exists.",
    PLAN_NOT_FOUND: "The plan was not found.",
} as const;

export const DOMAIN_ERROR_CODES = {
    INVALID_PLAN_CODE: "INVALID_PLAN_CODE",
    INVALID_PLAN_EMAILS_PER_MONTH: "INVALID_PLAN_EMAILS_PER_MONTH",
    INVALID_PLAN_MAX_USERS: "INVALID_PLAN_MAX_USERS",
    INVALID_PLAN_NAME: "INVALID_PLAN_NAME",
    INVALID_PLAN_STORAGE_BYTES: "INVALID_PLAN_STORAGE_BYTES",
    PLAN_CODE_ALREADY_EXISTS: "PLAN_CODE_ALREADY_EXISTS",
    PLAN_NOT_FOUND: "PLAN_NOT_FOUND",
} as const;
