export interface CreateInvitationInput {
    tenantId: string | undefined;
    companyId: string;
    roleId: string;
    recipient: string;
    mechanism: string;
}
