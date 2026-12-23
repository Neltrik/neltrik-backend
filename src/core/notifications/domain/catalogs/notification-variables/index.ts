export const NOTIFICATION_VARIABLES = {
    RESET_PASSWORD: ["name", "email", "resetUrl", "tenantName"],
    EMAIL_VERIFICATION: ["name", "email", "verificationUrl", "tenantName"],
    EMAIL_VERIFICATION_CANDIDATE: ["firstName", "lastName", "verificationCode"],
    ACCOUNT_DELETED: ["name", "email"],
    INVITATION: ["inviterName", "tenantName", "invitationUrl"],
    COMPANY_INVITATION: ["inviterName", "companyName", "tenantName", "invitationUrl"],
    WELCOME: ["name", "tenantName"],
} as const;
export type NotificationVariable = (typeof NOTIFICATION_VARIABLES)[keyof typeof NOTIFICATION_VARIABLES][number];
