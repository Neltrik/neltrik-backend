import { type ResourceStatus } from "@/types/index";

export interface GetCompanyOutput {
    id: string;
    tenantId: string;
    name: string;
    slug: string;
    status: ResourceStatus;
    createdAt: Date;
    updatedAt: Date;
}
