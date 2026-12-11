export class GetPlanLimitsResponseDto {
    storageBytes!: number | null;
    maxUsers!: number | null;
    emailsPerMonth!: number | null;
}

export class GetTenantPlanResponseDto {
    id!: string;
    code!: string;
    name!: string;
    storageBytes!: number | null;
    maxUsers!: number | null;
    emailsPerMonth!: number | null;
    isDefault!: boolean;
    createdAt!: Date;
    updatedAt!: Date;
}
