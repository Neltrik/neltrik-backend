import {
    CreateCompanyOhsUseCase,
    CreateMembershipOhsUseCase,
    DeleteCompanyOhsUseCase,
    FindActiveByUserAndCompanyOhsUseCase,
    GetMembershipOhsUseCase,
    RemoveMembershipOhsUseCase,
} from "../../application/use-cases-ohs";

export class CreateCompanyOhsUseCaseSpy extends CreateCompanyOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never, {} as never);
    }
}

export class CreateMembershipOhsUseCaseSpy extends CreateMembershipOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never, {} as never, {} as never);
    }
}

export class DeleteCompanyOhsUseCaseSpy extends DeleteCompanyOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never);
    }
}

export class FindActiveByUserAndCompanyOhsUseCaseSpy extends FindActiveByUserAndCompanyOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never);
    }
}

export class GetMembershipOhsUseCaseSpy extends GetMembershipOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never);
    }
}

export class RemoveMembershipOhsUseCaseSpy extends RemoveMembershipOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never);
    }
}
