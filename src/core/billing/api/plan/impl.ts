import { Injectable } from "@nestjs/common";

import { GetPlanLimitsOhsUseCase, GetTenantPlanOhsUseCase } from "../../application/use-cases-ohs";
import { PlanApi } from "./contract";
import type { GetPlanLimitsResponseDto, GetTenantPlanResponseDto } from "./result.dto";

@Injectable()
export class PlanApiImpl extends PlanApi {
    constructor(
        private readonly getPlanLimitsOhsUseCase: GetPlanLimitsOhsUseCase,
        private readonly getTenantPlanOhsUseCase: GetTenantPlanOhsUseCase,
    ) {
        super();
    }

    public async getPlanLimits(id: string): Promise<GetPlanLimitsResponseDto> {
        const result = await this.getPlanLimitsOhsUseCase.execute(id);
        return result;
    }

    public async get(tenantId: string): Promise<GetTenantPlanResponseDto> {
        const result = await this.getTenantPlanOhsUseCase.execute(tenantId);
        return result;
    }
}
