import { type ResourceStatus } from "@/types/index";

import { type Email } from "../../../../../domain/value-objects";

export type GetUsersOutput = {
    id: string;
    firstName: string;
    lastName: string;
    email: Email;
    tenantId: string;
    status: ResourceStatus;
    isPlatformAdmin: boolean;
    suspendedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
};
