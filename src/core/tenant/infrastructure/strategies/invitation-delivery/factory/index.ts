import { Injectable } from "@nestjs/common";

import { UnsupportedDeliveryMechanismError } from "../../../../domain/errors/invitation";
import { InvitationDeliveryStrategy, InvitationDeliveryStrategyFactory } from "../../../../domain/interfaces";
import { ManualStrategy } from "../manual";

@Injectable()
export class InvitationDeliveryStrategyFactoryImpl extends InvitationDeliveryStrategyFactory {
    constructor(private readonly manualStrategy: ManualStrategy) {
        super();
    }

    public create(mechanism: string): InvitationDeliveryStrategy {
        switch (mechanism) {
            case "manual":
                return this.manualStrategy;
            default:
                throw new UnsupportedDeliveryMechanismError();
        }
    }
}
