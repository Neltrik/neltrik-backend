import {
    InvalidPlanCodeError,
    InvalidPlanEmailsPerMonthError,
    InvalidPlanMaxUsersError,
    InvalidPlanNameError,
    InvalidPlanStorageBytesError,
} from "../../errors";
import { PLAN_CODE, type PlanCode, type PlanProps } from "../../types";
import { Plan } from "./index";

const createProps = (): PlanProps => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return {
        id: "plan-id",
        code: "free",
        name: "Plan Básico",
        storageBytes: 1073741824,
        maxUsers: 5,
        emailsPerMonth: 1000,
        isDefault: false,
        createdAt,
        updatedAt: createdAt,
    };
};

describe("Plan", () => {
    it("should create a plan", () => {
        const props = createProps();
        const { isDefault: _isDefault, ...restProps } = props;
        const plan = Plan.create(restProps);
        expect(plan.id).toBe(props.id);
        expect(plan.code).toBe(props.code);
        expect(plan.name).toBe(props.name);
        expect(plan.storageBytes).toBe(props.storageBytes);
        expect(plan.maxUsers).toBe(props.maxUsers);
        expect(plan.emailsPerMonth).toBe(props.emailsPerMonth);
        expect(plan.isDefault).toBe(false);
        expect(plan.createdAt).toBe(props.createdAt);
        expect(plan.updatedAt).toBe(props.createdAt);
    });

    it("should restore a plan", () => {
        const props = createProps();
        const plan = Plan.restore(props);
        expect(plan.id).toBe(props.id);
        expect(plan.code).toBe(props.code);
        expect(plan.name).toBe(props.name);
        expect(plan.storageBytes).toBe(props.storageBytes);
        expect(plan.maxUsers).toBe(props.maxUsers);
        expect(plan.emailsPerMonth).toBe(props.emailsPerMonth);
        expect(plan.isDefault).toBe(props.isDefault);
        expect(plan.createdAt).toBe(props.createdAt);
        expect(plan.updatedAt).toBe(props.updatedAt);
    });
});

describe("Validations", () => {
    it("should throw InvalidPlanNameError when name is invalid", () => {
        const props = createProps();
        expect(() => Plan.restore({ ...props, name: "" })).toThrow(InvalidPlanNameError);
        expect(() => Plan.restore({ ...props, name: "   " })).toThrow(InvalidPlanNameError);
        expect(() => Plan.restore({ ...props, name: "A".repeat(101) })).toThrow(InvalidPlanNameError);
    });

    it("should accept a name with exactly 100 characters", () => {
        const props = createProps();
        const name = "A".repeat(100);
        const plan = Plan.restore({ ...props, name });
        expect(plan.name).toBe(name);
    });

    it("should throw InvalidPlanStorageBytesError when storage bytes are negative", () => {
        const props = createProps();
        expect(() => Plan.restore({ ...props, storageBytes: -1 })).toThrow(InvalidPlanStorageBytesError);
    });

    it("should throw InvalidPlanMaxUsersError when max users are less than one", () => {
        const props = createProps();
        expect(() => Plan.restore({ ...props, maxUsers: 0 })).toThrow(InvalidPlanMaxUsersError);
        expect(() => Plan.restore({ ...props, maxUsers: -1 })).toThrow(InvalidPlanMaxUsersError);
    });

    it("should throw InvalidPlanEmailsPerMonthError when emails per month are negative", () => {
        const props = createProps();
        expect(() => Plan.restore({ ...props, emailsPerMonth: -1 })).toThrow(InvalidPlanEmailsPerMonthError);
    });

    it("should accept null limits and zero values where allowed", () => {
        const plan = Plan.restore({ ...createProps(), storageBytes: null, maxUsers: null, emailsPerMonth: null });
        expect(plan.storageBytes).toBeNull();
        expect(plan.maxUsers).toBeNull();
        expect(plan.emailsPerMonth).toBeNull();
        plan.update({ storageBytes: 0, emailsPerMonth: 0 });
        expect(plan.storageBytes).toBe(0);
        expect(plan.emailsPerMonth).toBe(0);
    });
});

describe("Mutations & State Transitions", () => {
    it("should update plan properties", () => {
        const plan = Plan.restore(createProps());
        const previousUpdatedAt = plan.updatedAt;
        plan.update({
            code: "free",
            name: "Plan Premium",
            storageBytes: 2147483648,
            maxUsers: 10,
            emailsPerMonth: 5000,
            isDefault: true,
        });
        expect(plan.code).toBe("free");
        expect(plan.name).toBe("Plan Premium");
        expect(plan.storageBytes).toBe(2147483648);
        expect(plan.maxUsers).toBe(10);
        expect(plan.emailsPerMonth).toBe(5000);
        expect(plan.isDefault).toBe(true);
        expect(plan.updatedAt.getTime()).toBeGreaterThanOrEqual(previousUpdatedAt.getTime());
    });

    it("should throw validation errors when updating with invalid properties", () => {
        const plan = Plan.restore(createProps());
        expect(() => plan.update({ name: "" })).toThrow(InvalidPlanNameError);
        expect(() => plan.update({ storageBytes: -1 })).toThrow(InvalidPlanStorageBytesError);
        expect(() => plan.update({ maxUsers: 0 })).toThrow(InvalidPlanMaxUsersError);
        expect(() => plan.update({ emailsPerMonth: -1 })).toThrow(InvalidPlanEmailsPerMonthError);
    });

    it("should preserve limits when undefined is provided", () => {
        const plan = Plan.restore(createProps());
        const storageBytes = plan.storageBytes;
        const maxUsers = plan.maxUsers;
        const emailsPerMonth = plan.emailsPerMonth;
        plan.update({ storageBytes: undefined, maxUsers: undefined, emailsPerMonth: undefined });
        expect(plan.storageBytes).toBe(storageBytes);
        expect(plan.maxUsers).toBe(maxUsers);
        expect(plan.emailsPerMonth).toBe(emailsPerMonth);
    });

    it.each(Object.values(PLAN_CODE) as PlanCode[])("should accept code %s", (code) => {
        const props = createProps();
        const plan = Plan.restore({ ...props, code });
        expect(plan.code).toBe(code);
    });

    it("should throw InvalidPlanCodeError when code is not allowed", () => {
        const props = createProps();
        const code = "invalid" as PlanCode;
        expect(() => Plan.restore({ ...props, code })).toThrow(InvalidPlanCodeError);
    });

    it("should allow updating isDefault from true to false", () => {
        const plan = Plan.restore({ ...createProps(), isDefault: true });
        plan.update({ isDefault: false });
        expect(plan.isDefault).toBe(false);
    });
});
