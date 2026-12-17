import type { OrganizationUser as PrismaOrganizationUser } from "@prisma/client";

import { OrganizationUser } from "../../../domain/entities";
import { Email } from "../../../domain/value-objects";

export class OrganizationUserMapper {
    public static toPersistence(organizationUser: OrganizationUser) {
        return {
            id: organizationUser.id,
            firstName: organizationUser.firstName,
            lastName: organizationUser.lastName,
            email: organizationUser.email.value,
            tenantId: organizationUser.tenantId,
            status: organizationUser.status,
            isPlatformAdmin: organizationUser.isPlatformAdmin,
            version: organizationUser.version,
            createdAt: organizationUser.createdAt,
            updatedAt: organizationUser.updatedAt,
            suspendedAt: organizationUser.suspendedAt,
        };
    }

    public static toDomain(organizationUser: PrismaOrganizationUser): OrganizationUser {
        return OrganizationUser.restore({
            id: organizationUser.id,
            firstName: organizationUser.firstName,
            lastName: organizationUser.lastName,
            email: Email.create(organizationUser.email),
            tenantId: organizationUser.tenantId,
            status: organizationUser.status,
            isPlatformAdmin: organizationUser.isPlatformAdmin,
            version: organizationUser.version,
            createdAt: organizationUser.createdAt,
            updatedAt: organizationUser.updatedAt,
            suspendedAt: organizationUser.suspendedAt,
        });
    }
}
