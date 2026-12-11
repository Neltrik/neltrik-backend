import { Injectable } from "@nestjs/common";

import {
    CreateTenantSubscriptionOhsUseCase,
    GetActiveTenantSubscriptionOhsUseCase,
} from "../../application/use-cases-ohs";
import { TenantSubscriptionApi } from "./contract";
import type { CreateTenantSubscriptionResultDto, GetActiveTenantSubscriptionResponseDto } from "./result.dto";

@Injectable()
export class TenantSubscriptionApiImpl extends TenantSubscriptionApi {
    constructor(
        private readonly createTenantSubscriptionOhsUseCase: CreateTenantSubscriptionOhsUseCase,
        private readonly getActiveTenantSubscriptionOhsUseCase: GetActiveTenantSubscriptionOhsUseCase,
    ) {
        super();
    }

    public async create(input: CreateTenantSubscriptionResultDto): Promise<void> {
        await this.createTenantSubscriptionOhsUseCase.execute(input);
    }

    public async getActive(tenantId: string): Promise<GetActiveTenantSubscriptionResponseDto> {
        const result = await this.getActiveTenantSubscriptionOhsUseCase.execute(tenantId);
        return result;
    }
}
