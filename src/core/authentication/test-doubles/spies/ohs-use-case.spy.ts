import { RevokeAllSessionsOhsUseCase } from "../../application/use-cases-ohs";

export class RevokeAllSessionsOhsUseCaseSpy extends RevokeAllSessionsOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never, {} as never);
    }
}
