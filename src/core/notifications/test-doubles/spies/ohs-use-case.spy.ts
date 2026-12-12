import { ListNotificationsOhsUseCase, SendNotificationOhsUseCase } from "../../application/use-cases-ohs";

export class SendNotificationOhsUseCaseSpy extends SendNotificationOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never, {} as never, {} as never, {} as never, {} as never, {} as never);
    }
}

export class ListNotificationsOhsUseCaseSpy extends ListNotificationsOhsUseCase {
    public override execute = jest.fn();

    constructor() {
        super({} as never);
    }
}
