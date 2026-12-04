export interface InvitationDeliveryResult {
    magicLink: string;
}

export abstract class SyncInvitationDeliveryStrategy {
    public abstract deliver(token: string, recipient: string): InvitationDeliveryResult;
}

abstract class AsyncInvitationDeliveryStrategy {
    public abstract deliver(token: string, recipient: string): Promise<InvitationDeliveryResult>;
}

export type InvitationDeliveryStrategy = SyncInvitationDeliveryStrategy | AsyncInvitationDeliveryStrategy;

export abstract class InvitationDeliveryStrategyFactory {
    public abstract create(mechanism: string): InvitationDeliveryStrategy;
}
