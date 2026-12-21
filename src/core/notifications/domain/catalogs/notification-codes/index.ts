export const NOTIFICATION_CODES = {
    // Authentication
    RESET_PASSWORD: "RESET_PASSWORD",
    EMAIL_VERIFICATION: "EMAIL_VERIFICATION",

    // Account / System
    ACCOUNT_DELETED: "ACCOUNT_DELETED",

    // Tenant
    INVITATION: "INVITATION",

    // Company
    COMPANY_INVITATION: "COMPANY_INVITATION",

    // Marketing
    WELCOME: "WELCOME",
} as const;
export type NotificationCode = (typeof NOTIFICATION_CODES)[keyof typeof NOTIFICATION_CODES];
