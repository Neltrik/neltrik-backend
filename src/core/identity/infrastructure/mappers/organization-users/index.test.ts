import type { OrganizationUser as PrismaOrganizationUser } from "@prisma/client";

import { RESOURCE_STATUS } from "@/types/index";

import { OrganizationUser } from "../../../domain/entities";
import { type OrganizationUserState } from "../../../domain/types";
import { Email } from "../../../domain/value-objects/email";
import { OrganizationUserMapper } from "./index";

const createProps = (): OrganizationUserState => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return {
        id: "user-id",
        firstName: "Omar",
        lastName: "Vargas",
        email: Email.create("omar@gmail.com"),
        tenantId: "tenant-id",
        status: RESOURCE_STATUS.ACTIVE,
        isPlatformAdmin: false,
        version: 0,
        createdAt,
        updatedAt: createdAt,
        suspendedAt: null,
    };
};

describe("UserMapper", () => {
    it("should map a domain user to persistence", () => {
        const user = OrganizationUser.restore(createProps());
        const persistence = OrganizationUserMapper.toPersistence(user);
        expect(persistence).toEqual({
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email.value,
            tenantId: user.tenantId,
            status: user.status,
            isPlatformAdmin: user.isPlatformAdmin,
            version: user.version,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            suspendedAt: user.suspendedAt,
        });
    });

    it("should map a persistence user to domain", () => {
        const props = createProps();
        const persistence: PrismaOrganizationUser = { ...props, email: props.email.value };
        const user = OrganizationUserMapper.toDomain(persistence);
        expect(user).toBeInstanceOf(OrganizationUser);
        expect(user.id).toBe(persistence.id);
        expect(user.firstName).toBe(persistence.firstName);
        expect(user.lastName).toBe(persistence.lastName);
        expect(user.email.value).toBe(persistence.email);
        expect(user.tenantId).toBe(persistence.tenantId);
        expect(user.status).toBe(persistence.status);
        expect(user.isPlatformAdmin).toBe(persistence.isPlatformAdmin);
        expect(user.version).toBe(persistence.version);
        expect(user.createdAt).toEqual(persistence.createdAt);
        expect(user.updatedAt).toEqual(persistence.updatedAt);
        expect(user.suspendedAt).toBeNull();
    });

    it("should preserve isPlatformAdmin when mapping to domain", () => {
        const props = createProps();
        const persistence: PrismaOrganizationUser = { ...props, email: props.email.value, isPlatformAdmin: true };
        const user = OrganizationUserMapper.toDomain(persistence);
        expect(user.isPlatformAdmin).toBe(true);
    });

    it("should preserve suspendedAt when mapping to domain", () => {
        const suspendedAt = new Date("2025-02-01T00:00:00.000Z");
        const props = createProps();
        const persistence: PrismaOrganizationUser = {
            ...props,
            email: props.email.value,
            status: RESOURCE_STATUS.SUSPENDED,
            suspendedAt,
        };
        const user = OrganizationUserMapper.toDomain(persistence);
        expect(user.status).toBe(RESOURCE_STATUS.SUSPENDED);
        expect(user.suspendedAt).toEqual(suspendedAt);
    });

    it("should preserve version when mapping to domain", () => {
        const props = createProps();
        const persistence: PrismaOrganizationUser = { ...props, email: props.email.value, version: 5 };
        const user = OrganizationUserMapper.toDomain(persistence);
        expect(user.version).toBe(5);
    });

    it("should preserve all properties when mapping from domain to persistence and back", () => {
        const props = createProps();
        const user = OrganizationUser.restore(props);
        const persistence = OrganizationUserMapper.toPersistence(user);
        const restoredUser = OrganizationUserMapper.toDomain(persistence);
        expect(restoredUser.id).toBe(user.id);
        expect(restoredUser.firstName).toBe(user.firstName);
        expect(restoredUser.lastName).toBe(user.lastName);
        expect(restoredUser.email.value).toBe(user.email.value);
        expect(restoredUser.tenantId).toBe(user.tenantId);
        expect(restoredUser.status).toBe(user.status);
        expect(restoredUser.isPlatformAdmin).toBe(user.isPlatformAdmin);
        expect(restoredUser.version).toBe(user.version);
        expect(restoredUser.createdAt).toEqual(user.createdAt);
        expect(restoredUser.updatedAt).toEqual(user.updatedAt);
        expect(restoredUser.suspendedAt).toBe(user.suspendedAt);
    });

    it("should preserve platform admin status when mapping from domain to persistence", () => {
        const props = createProps();
        props.isPlatformAdmin = true;
        const user = OrganizationUser.restore(props);
        const persistence = OrganizationUserMapper.toPersistence(user);
        expect(persistence.isPlatformAdmin).toBe(true);
    });
});
