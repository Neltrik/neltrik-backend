import { Injectable } from "@nestjs/common";

import {
    CreateTenantSubscriptionOhsUseCase,
    DeleteTenantSubscriptionUseCase,
    GetActiveTenantSubscriptionOhsUseCase,
} from "../../application/use-cases-ohs";
import { TenantSubscriptionApi } from "./contract";
import type { CreateTenantSubscriptionResultDto, GetActiveTenantSubscriptionResponseDto } from "./result.dto";

@Injectable()
export class TenantSubscriptionApiImpl extends TenantSubscriptionApi {
    constructor(
        private readonly createTenantSubscriptionOhsUseCase: CreateTenantSubscriptionOhsUseCase,
        private readonly deleteTenantSubscriptionUseCase: DeleteTenantSubscriptionUseCase,
        private readonly getActiveTenantSubscriptionOhsUseCase: GetActiveTenantSubscriptionOhsUseCase,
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

    public async getActive(tenantId: string): Promise<GetActiveTenantSubscriptionResponseDto> {
        const result = await this.getActiveTenantSubscriptionOhsUseCase.execute(tenantId);
        return result;
    }
}
