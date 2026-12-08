import {
    InvalidPlanCodeError,
    InvalidPlanEmailsPerMonthError,
    InvalidPlanMaxUsersError,
    InvalidPlanNameError,
    InvalidPlanStorageBytesError,
} from "../../errors";
import { PLAN_CODE, type PlanCode, type PlanProps } from "../../types";

export class Plan {
    private props: PlanProps;

    private constructor(props: PlanProps) {
        this.ensureCodeIsValid(props.code);
        this.ensureNameIsValid(props.name);
        this.ensureStorageBytesIsValid(props.storageBytes);
        this.ensureMaxUsersIsValid(props.maxUsers);
        this.ensureEmailsPerMonthIsValid(props.emailsPerMonth);
        this.props = props;
    }

    public static create(props: Omit<PlanProps, "isDefault">): Plan {
        return new Plan({ ...props, isDefault: false });
    }

    public static restore(props: PlanProps): Plan {
        return new Plan(props);
    }

    private ensureCodeIsValid(code: PlanCode): void {
        const allowedCodes = Object.values(PLAN_CODE);
        if (!allowedCodes.includes(code)) {
            throw new InvalidPlanCodeError();
        }
    }

    private ensureNameIsValid(name: string): void {
        if (!name || name.trim().length === 0) {
            throw new InvalidPlanNameError();
        }
        if (name.length > 100) {
            throw new InvalidPlanNameError();
        }
    }

    private ensureStorageBytesIsValid(storageBytes: number | null): void {
        if (storageBytes !== null && storageBytes < 0) {
            throw new InvalidPlanStorageBytesError();
        }
    }

    private ensureMaxUsersIsValid(maxUsers: number | null): void {
        if (maxUsers !== null && maxUsers < 1) {
            throw new InvalidPlanMaxUsersError();
        }
    }

    private ensureEmailsPerMonthIsValid(emailsPerMonth: number | null): void {
        if (emailsPerMonth !== null && emailsPerMonth < 0) {
            throw new InvalidPlanEmailsPerMonthError();
        }
    }

    public update(params: {
        code?: PlanCode | undefined;
        name?: string | undefined;
        storageBytes?: number | undefined;
        maxUsers?: number | undefined;
        emailsPerMonth?: number | undefined;
        isDefault?: boolean | undefined;
    }): void {
        if (params.code !== undefined) {
            this.ensureCodeIsValid(params.code);
            this.props.code = params.code;
        }
        if (params.name !== undefined) {
            this.ensureNameIsValid(params.name);
            this.props.name = params.name;
        }
        if (params.storageBytes !== undefined) {
            this.ensureStorageBytesIsValid(params.storageBytes);
            this.props.storageBytes = params.storageBytes;
        }
        if (params.maxUsers !== undefined) {
            this.ensureMaxUsersIsValid(params.maxUsers);
            this.props.maxUsers = params.maxUsers;
        }
        if (params.emailsPerMonth !== undefined) {
            this.ensureEmailsPerMonthIsValid(params.emailsPerMonth);
            this.props.emailsPerMonth = params.emailsPerMonth;
        }
        if (params.isDefault !== undefined) {
            this.props.isDefault = params.isDefault;
        }
        this.props.updatedAt = new Date();
    }

    public get id(): string {
        return this.props.id;
    }

    public get code(): string {
        return this.props.code;
    }

    public get name(): string {
        return this.props.name;
    }

    public get storageBytes(): number | null {
        return this.props.storageBytes;
    }

    public get maxUsers(): number | null {
        return this.props.maxUsers;
    }

    public get emailsPerMonth(): number | null {
        return this.props.emailsPerMonth;
    }

    public get isDefault(): boolean {
        return this.props.isDefault;
    }

    public get createdAt(): Date {
        return this.props.createdAt;
    }

    public get updatedAt(): Date {
        return this.props.updatedAt;
    }
}
