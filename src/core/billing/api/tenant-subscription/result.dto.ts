import { type ResourceStatus } from "@/types/index";

export class GetActiveTenantSubscriptionResponseDto {
    id!: string;
    tenantId!: string;
    planId!: string;
    status!: ResourceStatus;
    activatedAt!: Date;
    createdAt!: Date;
    updatedAt!: Date;
}

export class CreateTenantSubscriptionResultDto {
    tenantId!: string;
    planId!: string;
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
