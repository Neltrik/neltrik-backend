import { Injectable } from "@nestjs/common";

import { GetPlanLimitsOhsUseCase } from "../../application/use-cases-ohs";
import { PlanApi } from "./contract";
import type { GetPlanLimitsResponseDto } from "./result.dto";

@Injectable()
export class PlanApiImpl extends PlanApi {
    constructor(private readonly getPlanLimitsOhsUseCase: GetPlanLimitsOhsUseCase) {
        super();
    }

    public async getPlanLimits(id: string): Promise<GetPlanLimitsResponseDto> {
        const result = await this.getPlanLimitsOhsUseCase.execute(id);
        return result;
    }
}
