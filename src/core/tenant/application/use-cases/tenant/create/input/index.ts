import type { TenantType } from "../../../../../domain/types";

export interface CreateTenantInput {
    name: string;
    planId: string;
    type: TenantType;
    ownerFirstName: string;
    ownerLastName: string;
    ownerEmail: string;
    ownerRoleId: string;
}
