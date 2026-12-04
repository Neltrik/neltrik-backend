import { Injectable } from "@nestjs/common";

import { UnsupportedEmailProviderError } from "../../../domain/errors";
import { EmailSenderFactory } from "../../../domain/interfaces";
import { EMAIL_PROVIDER } from "../../../domain/types";
import { EmailSender, NodemailerEmailSender } from "../../providers/email";

@Injectable()
export class EmailSenderFactoryImpl extends EmailSenderFactory {
    constructor(private readonly nodemailerEmailSender: NodemailerEmailSender) {
        super();
    }

    public create(provider: string): EmailSender {
        switch (provider) {
            case EMAIL_PROVIDER.NODEMAILER:
                return this.nodemailerEmailSender;
            default:
                throw new UnsupportedEmailProviderError();
        }
    }
}
