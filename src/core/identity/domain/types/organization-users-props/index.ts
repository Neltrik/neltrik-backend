import { type ResourceStatus } from "@/types/index";

import type { Email } from "../../value-objects";

interface OrganizationUserProps {
    id: string;
    firstName: string;
    lastName: string;
    email: Email;
    tenantId: string;
    version: number;
    isPlatformAdmin: boolean;
    createdAt: Date;
    updatedAt: Date;
    suspendedAt: Date | null;
}

export type OrganizationUserState = OrganizationUserProps & {
    status: ResourceStatus;
};
