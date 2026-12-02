export const ERROR_MESSAGES = {
    INVALID_EMAIL: "The email is invalid.",
    INVALID_FIRST_NAME: "The first name is invalid.",
    INVALID_LAST_NAME: "The last name is invalid.",
    EMAIL_ALREADY_EXISTS: "The email already exists.",
    USER_NOT_FOUND: "User not found.",
    USER_ALREADY_SUSPENDED: "The user is already suspended.",
    USER_ALREADY_ACTIVE: "The user is already active.",
    CANNOT_SUSPEND_SELF: "You cannot suspend yourself.",
} as const;

export const DOMAIN_ERROR_CODES = {
    INVALID_EMAIL: "INVALID_EMAIL",
    INVALID_FIRST_NAME: "INVALID_FIRST_NAME",
    INVALID_LAST_NAME: "INVALID_LAST_NAME",
    EMAIL_ALREADY_EXISTS: "EMAIL_ALREADY_EXISTS",
    USER_NOT_FOUND: "USER_NOT_FOUND",
    USER_ALREADY_SUSPENDED: "USER_ALREADY_SUSPENDED",
    USER_ALREADY_ACTIVE: "USER_ALREADY_ACTIVE",
    CANNOT_SUSPEND_SELF: "CANNOT_SUSPEND_SELF",
} as const;
