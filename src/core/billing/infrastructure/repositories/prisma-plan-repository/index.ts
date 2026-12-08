import { Injectable } from "@nestjs/common";

import { PrismaService } from "@/prisma/index";
import { PaginationInput, withPaginationArgs } from "@/shared/pagination";

import { Plan } from "../../../domain/entities";
import { PlanRepository } from "../../../domain/interfaces";
import { PlanMapper } from "../../mappers";

@Injectable()
export class PrismaPlanRepository extends PlanRepository {
    constructor(private readonly prisma: PrismaService) {
        super();
    }

    public async create(plan: Plan): Promise<void> {
        await this.prisma.tenantClient.plan.create({ data: PlanMapper.toPersistence(plan) });
    }

    public async update(plan: Plan): Promise<void> {
        await this.prisma.tenantClient.plan.update({ where: { id: plan.id }, data: PlanMapper.toPersistence(plan) });
    }

    public async get(id: string): Promise<Plan | null> {
        const plan = await this.prisma.tenantClient.plan.findUnique({ where: { id } });
        if (!plan) {
            return null;
        }
        return PlanMapper.toDomain(plan);
    }

    public async list(params: PaginationInput): Promise<Plan[]> {
        const plans = await this.prisma.tenantClient.plan.findMany({
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            ...withPaginationArgs({ cursor: params.cursor, limit: params.limit }),
        });
        return plans.map((plan) => PlanMapper.toDomain(plan));
    }

    public async existsByCode(code: string): Promise<boolean> {
        const plan = await this.prisma.tenantClient.plan.findUnique({ where: { code }, select: { id: true } });
        return plan !== null;
    }

    public async findByCode(code: string): Promise<Plan | null> {
        const plan = await this.prisma.tenantClient.plan.findUnique({ where: { code } });
        if (!plan) {
            return null;
        }
        return PlanMapper.toDomain(plan);
    }

    public async findDefault(): Promise<Plan | null> {
        const plan = await this.prisma.tenantClient.plan.findFirst({ where: { isDefault: true } });
        if (!plan) {
            return null;
        }
        return PlanMapper.toDomain(plan);
    }
}
