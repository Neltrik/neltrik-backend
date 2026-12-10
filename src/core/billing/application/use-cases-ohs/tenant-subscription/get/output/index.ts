export interface GetTenantPlanOutput {
    id: string;
    code: string;
    name: string;
    storageBytes: number | null;
    maxUsers: number | null;
    emailsPerMonth: number | null;
    isDefault: boolean;
    createdAt: Date;
    updatedAt: Date;
}
