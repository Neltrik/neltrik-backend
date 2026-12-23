import {
    CheckCandidateEmailAvailabilityOhsUseCase,
    CreateCandidateOhsUseCase,
    DeleteCandidateOhsUseCase,
    DeleteOrganizationUserOhsUseCase,
    GetOrganizationUserByIdOhsUseCase,
    ListOrganizationUserOhsUseCase,
    RegisterOrganizationUserOhsUseCase,
} from "../../application/use-cases-ohs";

export class RegisterOrganizationUserOhsUseCaseSpy extends RegisterOrganizationUserOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never, {} as never);
    }
}

export class GetOrganizationUserByIdOhsUseCaseSpy extends GetOrganizationUserByIdOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never);
    }
}

export class DeleteOrganizationUserOhsUseCaseSpy extends DeleteOrganizationUserOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never);
    }
}

export class ListOrganizationUserOhsUseCaseSpy extends ListOrganizationUserOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never);
    }
}

export class CheckCandidateEmailAvailabilityOhsUseCaseSpy extends CheckCandidateEmailAvailabilityOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never);
    }
}

export class CreateCandidateOhsUseCaseSpy extends CreateCandidateOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never, {} as never);
    }
}

export class DeleteCandidateOhsUseCaseSpy extends DeleteCandidateOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never);
    }
}
