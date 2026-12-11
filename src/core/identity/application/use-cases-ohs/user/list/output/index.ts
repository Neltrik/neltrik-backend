import { type ResourceStatus } from "@/types/index";

export type GetUsersOhsOutput = {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    tenantId: string;
    status: ResourceStatus;
    isPlatformAdmin: boolean;
    suspendedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
};
