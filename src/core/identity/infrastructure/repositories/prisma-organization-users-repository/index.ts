import { Injectable } from "@nestjs/common";

import { PrismaService } from "@/prisma/index";
import { OptimisticLockError } from "@/shared/errors";

import { OrganizationUser } from "../../../domain/entities";
import { OrganizationUserRepository } from "../../../domain/interfaces";
import { Email } from "../../../domain/value-objects";
import { OrganizationUserMapper } from "../../mappers";

@Injectable()
export class PrismaOrganizationUserRepository extends OrganizationUserRepository {
    constructor(private readonly prisma: PrismaService) {
        super();
    }

    public async create(organizationUser: OrganizationUser): Promise<void> {
        await this.prisma.tenantClient.organizationUser.create({
            data: OrganizationUserMapper.toPersistence(organizationUser),
        });
    }

    public async update(organizationUser: OrganizationUser): Promise<void> {
        const result = await this.prisma.tenantClient.organizationUser.updateMany({
            where: { id: organizationUser.id, version: organizationUser.version },
            data: { ...OrganizationUserMapper.toPersistence(organizationUser), version: organizationUser.version + 1 },
        });
        if (result.count === 0) {
            throw new OptimisticLockError();
        }
    }

    public async get(id: string): Promise<OrganizationUser | null> {
        const organizationUser = await this.prisma.tenantClient.organizationUser.findUnique({ where: { id } });
        if (!organizationUser) {
            return null;
        }
        return OrganizationUserMapper.toDomain(organizationUser);
    }

    public async list(): Promise<OrganizationUser[]> {
        const organizationUsers = await this.prisma.tenantClient.organizationUser.findMany();
        return organizationUsers.map((organizationUser) => OrganizationUserMapper.toDomain(organizationUser));
    }

    public async existsByEmail(email: Email): Promise<boolean> {
        const organizationUser = await this.prisma.tenantClient.organizationUser.findUnique({
            where: { email: email.value },
            select: { id: true },
        });
        return organizationUser !== null;
    }

    public async delete(id: string): Promise<void> {
        await this.prisma.tenantClient.organizationUser.delete({ where: { id } });
    }
}
