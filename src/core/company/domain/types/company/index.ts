import type { PaginationInput } from "@/shared/pagination";
import { type ResourceStatus } from "@/types/index";

export type CompanyProps = {
    id: string;
    tenantId: string;
    name: string;
    slug: string;
    status: ResourceStatus;
    createdAt: Date;
    updatedAt: Date;
};

export interface FindByUserMembershipParams extends PaginationInput {
    userId: string;
}
