import { RESOURCE_STATUS } from "@/types/index";

import {
    InvalidFirstNameError,
    InvalidLastNameError,
    UserAlreadyActiveError,
    UserAlreadySuspendedError,
} from "../../errors";
import type { UserState } from "../../types";
import { Email } from "../../value-objects/email";
import { User } from "./index";

const createProps = (): Omit<UserState, "status" | "version"> => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return {
        id: "user-id",
        firstName: "Omar",
        lastName: "Vargas",
        email: Email.create("omar@gmail.com"),
        tenantId: "tenant-id",
        isPlatformAdmin: false,
        createdAt,
        updatedAt: createdAt,
        suspendedAt: null,
    };
};
const restoreProps = (): UserState => ({ ...createProps(), status: RESOURCE_STATUS.SUSPENDED, version: 1 });

describe("User", () => {
    it("should restore a user preserving its persisted status", () => {
        const props = restoreProps();
        const user = User.restore(props);
        expect(user.status).toBe(RESOURCE_STATUS.SUSPENDED);
        expect(user.version).toBe(1);
    });

    it("should create a user with active status and version zero", () => {
        const user = User.create(createProps());
        expect(user.status).toBe(RESOURCE_STATUS.ACTIVE);
        expect(user.version).toBe(0);
    });

    it("should throw InvalidFirstNameError when first name is empty", () => {
        const props = createProps();
        props.firstName = "";
        expect(() => User.create(props)).toThrow(InvalidFirstNameError);
    });

    it("should throw InvalidFirstNameError when first name contains only spaces", () => {
        const props = createProps();
        props.firstName = "   ";
        expect(() => User.create(props)).toThrow(InvalidFirstNameError);
    });

    it("should throw InvalidLastNameError when last name is empty", () => {
        const props = createProps();
        props.lastName = "";
        expect(() => User.create(props)).toThrow(InvalidLastNameError);
    });

    it("should throw InvalidLastNameError when last name contains only spaces", () => {
        const props = createProps();
        props.lastName = "   ";
        expect(() => User.create(props)).toThrow(InvalidLastNameError);
    });

    it("should expose all properties through getters", () => {
        const props = createProps();
        const user = User.create(props);
        expect(user.id).toBe(props.id);
        expect(user.firstName).toBe(props.firstName);
        expect(user.lastName).toBe(props.lastName);
        expect(user.email).toEqual(props.email);
        expect(user.tenantId).toBe(props.tenantId);
        expect(user.isPlatformAdmin).toBe(props.isPlatformAdmin);
        expect(user.createdAt).toEqual(props.createdAt);
        expect(user.updatedAt).toEqual(props.updatedAt);
        expect(user.suspendedAt).toBeNull();
        expect(user.status).toBe(RESOURCE_STATUS.ACTIVE);
        expect(user.version).toBe(0);
    });

    it("should create a platform admin user", () => {
        const props = createProps();
        props.isPlatformAdmin = true;
        const user = User.create(props);
        expect(user.isPlatformAdmin).toBe(true);
    });

    it("should update the updatedAt property", () => {
        const user = User.create(createProps());
        const previousUpdatedAt = user.updatedAt;
        user.update();
        expect(user.updatedAt).toBeInstanceOf(Date);
        expect(user.updatedAt.getTime()).toBeGreaterThanOrEqual(previousUpdatedAt.getTime());
    });

    it("should suspend an active user", () => {
        const user = User.create(createProps());
        user.suspend();
        expect(user.status).toBe(RESOURCE_STATUS.SUSPENDED);
        expect(user.suspendedAt).toBeInstanceOf(Date);
        expect(user.updatedAt).toBeInstanceOf(Date);
        expect(user.updatedAt.getTime()).toBeGreaterThanOrEqual(user.createdAt.getTime());
    });

    it("should throw UserAlreadySuspendedError when user is already suspended", () => {
        const user = User.restore(restoreProps());
        expect(() => user.suspend()).toThrow(UserAlreadySuspendedError);
    });

    it("should reactivate a suspended user", () => {
        const user = User.restore(restoreProps());
        user.reactivate();
        expect(user.status).toBe(RESOURCE_STATUS.ACTIVE);
        expect(user.suspendedAt).toBeNull();
        expect(user.updatedAt).toBeInstanceOf(Date);
        expect(user.updatedAt.getTime()).toBeGreaterThanOrEqual(user.createdAt.getTime());
    });

    it("should throw UserAlreadyActiveError when user is already active", () => {
        const user = User.create(createProps());
        expect(() => user.reactivate()).toThrow(UserAlreadyActiveError);
    });

    it("should preserve user properties when suspending and reactivating", () => {
        const props = createProps();
        const user = User.create(props);
        user.suspend();
        user.reactivate();
        expect(user.id).toBe(props.id);
        expect(user.firstName).toBe(props.firstName);
        expect(user.lastName).toBe(props.lastName);
        expect(user.email).toEqual(props.email);
        expect(user.tenantId).toBe(props.tenantId);
        expect(user.isPlatformAdmin).toBe(false);
        expect(user.version).toBe(0);
        expect(user.status).toBe(RESOURCE_STATUS.ACTIVE);
        expect(user.suspendedAt).toBeNull();
    });
});
