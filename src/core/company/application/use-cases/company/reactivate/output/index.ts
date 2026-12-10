import { type ResourceStatus } from "@/types/index";

export interface ReactivateCompanyOutput {
    id: string;
    tenantId: string;
    name: string;
    slug: string;
    status: ResourceStatus;
    createdAt: Date;
    updatedAt: Date;
}
