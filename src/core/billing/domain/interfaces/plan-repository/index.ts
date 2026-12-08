import type { PaginationInput } from "@/shared/pagination";

import { type Plan } from "../../entities";

export abstract class PlanRepository {
    abstract create(plan: Plan): Promise<void>;
    abstract update(plan: Plan): Promise<void>;
    abstract get(id: string): Promise<Plan | null>;
    abstract list(params: PaginationInput): Promise<Plan[]>;
    abstract existsByCode(code: string): Promise<boolean>;
    abstract findByCode(code: string): Promise<Plan | null>;
    abstract findDefault(): Promise<Plan | null>;
}
