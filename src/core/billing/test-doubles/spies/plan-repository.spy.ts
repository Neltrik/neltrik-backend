import { type PaginationInput } from "@/shared/pagination";

import { type Plan } from "../../domain/entities";
import { PlanRepository } from "../../domain/interfaces";

export class PlanRepositorySpy extends PlanRepository {
    public create = jest.fn<Promise<void>, [Plan]>();
    public update = jest.fn<Promise<void>, [Plan]>();
    public get = jest.fn<Promise<Plan | null>, [string]>();
    public list = jest.fn<Promise<Plan[]>, [PaginationInput]>();
    public existsByCode = jest.fn<Promise<boolean>, [string]>();
    public findByCode = jest.fn<Promise<Plan | null>, [string]>();
    public findDefault = jest.fn<Promise<Plan | null>, [void]>();
}
