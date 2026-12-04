import { UnsupportedEmailProviderError } from "../../../domain/errors";
import type { EmailSender } from "../../../domain/interfaces";
import { EMAIL_PROVIDER } from "../../../domain/types";
import type { NodemailerEmailSender } from "../../providers/email";
import { EmailSenderFactoryImpl } from "./index";

describe("EmailSenderFactoryImpl", () => {
    const nodemailerEmailSender = {} as NodemailerEmailSender;
    let factory: EmailSenderFactoryImpl;

    beforeEach(() => {
        factory = new EmailSenderFactoryImpl(nodemailerEmailSender);
    });

    it("should return Nodemailer adapter when provider is NODEMAILER", () => {
        const result = factory.create(EMAIL_PROVIDER.NODEMAILER);
        expect(result).toBe(nodemailerEmailSender);
    });

    it("should throw UnsupportedEmailProviderError when provider is unknown", () => {
        expect(() => factory.create("UNKNOWN")).toThrow(UnsupportedEmailProviderError);
    });

    it("should throw UnsupportedEmailProviderError when provider is an empty string", () => {
        expect(() => factory.create("")).toThrow(UnsupportedEmailProviderError);
    });

    it("should return an instance of EmailSender", () => {
        const result: EmailSender = factory.create(EMAIL_PROVIDER.NODEMAILER);
        expect(result).toBe(nodemailerEmailSender);
    });

    it("should return the same Nodemailer instance on multiple calls", () => {
        const firstResult = factory.create(EMAIL_PROVIDER.NODEMAILER);
        const secondResult = factory.create(EMAIL_PROVIDER.NODEMAILER);
        expect(firstResult).toBe(secondResult);
    });
});
