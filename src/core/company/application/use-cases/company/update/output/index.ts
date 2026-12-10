import { type ResourceStatus } from "@/types/index";

export interface UpdateCompanyOutput {
    id: string;
    tenantId: string;
    name: string;
    slug: string;
    status: ResourceStatus;
    createdAt: Date;
    updatedAt: Date;
}
