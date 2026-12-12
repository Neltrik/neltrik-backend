import { Injectable } from "@nestjs/common";

import {
    CreateTenantSubscriptionOhsUseCase,
    DeleteTenantSubscriptionUseCase,
    GetActiveTenantSubscriptionOhsUseCase,
    GetTenantPlanOhsUseCase,
} from "../../application/use-cases-ohs";
import { TenantSubscriptionApi } from "./contract";
import type {
    CreateTenantSubscriptionResultDto,
    GetActiveTenantSubscriptionResponseDto,
    GetTenantPlanResponseDto,
} from "./result.dto";

@Injectable()
export class TenantSubscriptionApiImpl extends TenantSubscriptionApi {
    constructor(
        private readonly createTenantSubscriptionOhsUseCase: CreateTenantSubscriptionOhsUseCase,
        private readonly deleteTenantSubscriptionUseCase: DeleteTenantSubscriptionUseCase,
        private readonly getActiveTenantSubscriptionOhsUseCase: GetActiveTenantSubscriptionOhsUseCase,
        private readonly getTenantPlanOhsUseCase: GetTenantPlanOhsUseCase,
    ) {
        super();
    }

    public async create(input: CreateTenantSubscriptionResultDto): Promise<string> {
        const result = await this.createTenantSubscriptionOhsUseCase.execute(input);
        return result.id;
    }

    public async delete(id: string): Promise<void> {
        await this.deleteTenantSubscriptionUseCase.execute(id);
    }

    public async get(tenantId: string): Promise<GetTenantPlanResponseDto> {
        const result = await this.getTenantPlanOhsUseCase.execute(tenantId);
        return result;
    }

    public async getActive(tenantId: string): Promise<GetActiveTenantSubscriptionResponseDto> {
        const result = await this.getActiveTenantSubscriptionOhsUseCase.execute(tenantId);
        return result;
    }
}
