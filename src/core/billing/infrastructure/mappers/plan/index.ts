import type { Plan as PrismaPlan } from "@prisma/client";

import { Plan } from "../../../domain/entities";
import { type PlanCode } from "../../../domain/types";

export class PlanMapper {
    public static toPersistence(plan: Plan) {
        return {
            id: plan.id,
            code: plan.code,
            name: plan.name,
            storageBytes: plan.storageBytes === null ? null : BigInt(plan.storageBytes),
            maxUsers: plan.maxUsers,
            emailsPerMonth: plan.emailsPerMonth,
            isDefault: plan.isDefault,
            createdAt: plan.createdAt,
            updatedAt: plan.updatedAt,
        };
    }

    public static toDomain(plan: PrismaPlan): Plan {
        return Plan.restore({
            id: plan.id,
            code: plan.code as PlanCode,
            name: plan.name,
            storageBytes: plan.storageBytes === null ? null : Number(plan.storageBytes),
            maxUsers: plan.maxUsers,
            emailsPerMonth: plan.emailsPerMonth,
            isDefault: plan.isDefault,
            createdAt: plan.createdAt,
            updatedAt: plan.updatedAt,
        });
    }
}
