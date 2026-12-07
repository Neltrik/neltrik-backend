import type { Plan as PrismaPlan } from "@prisma/client";

import { Plan } from "../../../domain/entities";
import type { PlanProps } from "../../../domain/types";
import { PlanMapper } from "./index";

const createProps = (): PlanProps => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return {
        id: "plan-id",
        code: "basic",
        name: "Plan Básico",
        storageBytes: 1073741824,
        maxUsers: 5,
        emailsPerMonth: 1000,
        isDefault: false,
        createdAt,
        updatedAt: createdAt,
    };
};

describe("PlanMapper", () => {
    it("should map a domain plan to persistence", () => {
        const plan = Plan.restore(createProps());
        const persistence = PlanMapper.toPersistence(plan);
        expect(persistence).toEqual({
            id: plan.id,
            code: plan.code,
            name: plan.name,
            storageBytes: BigInt(plan.storageBytes!),
            maxUsers: plan.maxUsers,
            emailsPerMonth: plan.emailsPerMonth,
            isDefault: plan.isDefault,
            createdAt: plan.createdAt,
            updatedAt: plan.updatedAt,
        });
    });

    it("should map a persistence plan to domain", () => {
        const props = createProps();
        const persistence: PrismaPlan = { ...props, storageBytes: BigInt(props.storageBytes!) };
        const plan = PlanMapper.toDomain(persistence);
        expect(plan).toBeInstanceOf(Plan);
        expect(plan.id).toBe(persistence.id);
        expect(plan.code).toBe(persistence.code);
        expect(plan.name).toBe(persistence.name);
        expect(plan.storageBytes).toBe(Number(persistence.storageBytes));
        expect(plan.maxUsers).toBe(persistence.maxUsers);
        expect(plan.emailsPerMonth).toBe(persistence.emailsPerMonth);
        expect(plan.isDefault).toBe(persistence.isDefault);
        expect(plan.createdAt).toEqual(persistence.createdAt);
        expect(plan.updatedAt).toEqual(persistence.updatedAt);
    });

    it("should preserve null storage bytes when mapping to persistence", () => {
        const plan = Plan.restore({ ...createProps(), storageBytes: null });
        const persistence = PlanMapper.toPersistence(plan);
        expect(persistence.storageBytes).toBeNull();
    });

    it("should preserve null storage bytes when mapping to domain", () => {
        const persistence: PrismaPlan = { ...createProps(), storageBytes: null };
        const plan = PlanMapper.toDomain(persistence);
        expect(plan.storageBytes).toBeNull();
    });
});
