import { RESOURCE_STATUS, type ResourceStatus } from "@/types/index";

import {
    InvalidFirstNameError,
    InvalidLastNameError,
    UserAlreadyActiveError,
    UserAlreadySuspendedError,
} from "../../errors";
import type { OrganizationUserState } from "../../types";
import type { Email } from "../../value-objects/email";

export class OrganizationUser {
    private readonly props: OrganizationUserState;

    private constructor(props: OrganizationUserState) {
        this.ensureFirstNameIsNotEmpty(props.firstName);
        this.ensureLastNameIsNotEmpty(props.lastName);
        this.props = props;
    }

    public static create(props: Omit<OrganizationUserState, "status" | "version">): OrganizationUser {
        return new OrganizationUser({ ...props, status: RESOURCE_STATUS.ACTIVE, version: 0 });
    }

    public static restore(props: OrganizationUserState): OrganizationUser {
        return new OrganizationUser(props);
    }

    public update(): void {
        this.props.updatedAt = new Date();
    }

    public suspend(): void {
        this.ensureCanBeSuspended();
        this.props.status = RESOURCE_STATUS.SUSPENDED;
        this.props.suspendedAt = new Date();
        this.props.updatedAt = new Date();
    }

    public reactivate(): void {
        this.ensureCanBeReactivated();
        this.props.status = RESOURCE_STATUS.ACTIVE;
        this.props.suspendedAt = null;
        this.props.updatedAt = new Date();
    }

    private ensureFirstNameIsNotEmpty(firstName: string): void {
        if (firstName.trim() === "") {
            throw new InvalidFirstNameError();
        }
    }

    private ensureLastNameIsNotEmpty(lastName: string): void {
        if (lastName.trim() === "") {
            throw new InvalidLastNameError();
        }
    }

    private ensureCanBeSuspended(): void {
        if (this.props.status === RESOURCE_STATUS.SUSPENDED) {
            throw new UserAlreadySuspendedError();
        }
    }

    private ensureCanBeReactivated(): void {
        if (this.props.status === RESOURCE_STATUS.ACTIVE) {
            throw new UserAlreadyActiveError();
        }
    }

    public get id(): string {
        return this.props.id;
    }

    public get firstName(): string {
        return this.props.firstName;
    }

    public get lastName(): string {
        return this.props.lastName;
    }

    public get email(): Email {
        return this.props.email;
    }

    public get tenantId(): string {
        return this.props.tenantId;
    }

    public get status(): ResourceStatus {
        return this.props.status;
    }

    public get isPlatformAdmin(): boolean {
        return this.props.isPlatformAdmin;
    }

    public get createdAt(): Date {
        return this.props.createdAt;
    }

    public get updatedAt(): Date {
        return this.props.updatedAt;
    }

    public get suspendedAt(): Date | null {
        return this.props.suspendedAt;
    }

    public get version(): number {
        return this.props.version;
    }
}
