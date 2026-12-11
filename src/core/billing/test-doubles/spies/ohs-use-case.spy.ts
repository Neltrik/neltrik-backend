import {
    CreateTenantSubscriptionOhsUseCase,
    DeleteTenantSubscriptionUseCase,
    GetActiveTenantSubscriptionOhsUseCase,
    GetPlanLimitsOhsUseCase,
    GetTenantPlanOhsUseCase,
} from "../../application/use-cases-ohs";

export class GetPlanLimitsOhsUseCaseSpy extends GetPlanLimitsOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never);
    }
}

export class GetTenantPlanOhsUseCaseSpy extends GetTenantPlanOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never, {} as never);
    }
}

export class CreateTenantSubscriptionOhsUseCaseSpy extends CreateTenantSubscriptionOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never, {} as never, {} as never);
    }
}

export class DeleteTenantSubscriptionUseCaseSpy extends DeleteTenantSubscriptionUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never);
    }
}

export class GetActiveTenantSubscriptionOhsUseCaseSpy extends GetActiveTenantSubscriptionOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never);
    }
}
