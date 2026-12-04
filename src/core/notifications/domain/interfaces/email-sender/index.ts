import { type EmailMessage } from "../../types";

export abstract class EmailSender {
    public abstract send(message: EmailMessage): Promise<void>;
}

export abstract class EmailSenderFactory {
    public abstract create(provider: string): EmailSender;
}
