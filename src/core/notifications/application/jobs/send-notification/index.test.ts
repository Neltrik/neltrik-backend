import type { Notification } from "../../../domain/entities";
import { NotificationNotFoundError, TemplateVariableMissingError } from "../../../domain/errors";
import type { EmailSenderFactory, NotificationRepository, TemplateRenderer } from "../../../domain/interfaces";
import { EMAIL_PROVIDER, NOTIFICATION_CHANNEL } from "../../../domain/types";
import type { ResolveNotificationTemplateInternalUseCase } from "../../use-cases-internal";
import { SendNotificationJobsUseCase } from "./index";

const makeSut = (channels: Notification["channels"] = [NOTIFICATION_CHANNEL.EMAIL]) => {
    const notificationRepository = {
        findById: jest.fn(),
        update: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<NotificationRepository>;
    const resolveNotificationTemplateUseCase = {
        execute: jest.fn().mockResolvedValue({
            code: "WELCOME",
            subject: "Welcome {{name}}",
            body: "Hello {{name}}",
        }),
    } as unknown as jest.Mocked<ResolveNotificationTemplateInternalUseCase>;
    const templateRenderer = {
        render: jest.fn((template: string) => template.replace("{{name}}", "John")),
    } as unknown as jest.Mocked<TemplateRenderer>;
    const emailSender = { send: jest.fn().mockResolvedValue(undefined) };
    const emailSenderFactory = {
        create: jest.fn().mockReturnValue(emailSender),
    } as unknown as jest.Mocked<EmailSenderFactory>;
    const notification = {
        id: "notification-id",
        code: "WELCOME",
        locale: "en",
        tenantId: "tenant-id",
        recipientEmail: "user@example.com",
        payload: { name: "John" },
        channels,
        isSent: jest.fn().mockReturnValue(false),
        registerAttempt: jest.fn(),
        markAsSent: jest.fn(),
        markAsFailed: jest.fn(),
    } as unknown as jest.Mocked<Notification>;
    notificationRepository.findById.mockResolvedValue(notification);
    const input = { notificationId: notification.id };
    const useCase = new SendNotificationJobsUseCase(
        notificationRepository,
        templateRenderer,
        emailSenderFactory,
        resolveNotificationTemplateUseCase,
    );
    return {
        useCase,
        notificationRepository,
        resolveNotificationTemplateUseCase,
        templateRenderer,
        emailSenderFactory,
        emailSender,
        notification,
        input,
    };
};

describe("SendNotificationJobsUseCase", () => {
    it("should send notification successfully", async () => {
        const {
            useCase,
            notification,
            notificationRepository,
            resolveNotificationTemplateUseCase,
            templateRenderer,
            emailSenderFactory,
            emailSender,
            input,
        } = makeSut();
        await expect(useCase.execute(input)).resolves.toEqual({ notificationId: notification.id });
        expect(notification.registerAttempt).toHaveBeenCalledTimes(1);
        expect(resolveNotificationTemplateUseCase.execute).toHaveBeenCalledWith({
            code: notification.code,
            channel: NOTIFICATION_CHANNEL.EMAIL,
            locale: notification.locale,
            tenantId: notification.tenantId,
        });
        expect(templateRenderer.render).toHaveBeenNthCalledWith(1, "Welcome {{name}}", notification.payload);
        expect(templateRenderer.render).toHaveBeenNthCalledWith(2, "Hello {{name}}", notification.payload);
        expect(emailSenderFactory.create).toHaveBeenCalledWith(EMAIL_PROVIDER.NODEMAILER);
        expect(emailSender.send).toHaveBeenCalledWith({
            to: notification.recipientEmail,
            subject: "Welcome John",
            body: "Hello John",
            html: "Hello John",
        });
        expect(notification.markAsSent).toHaveBeenCalled();
        expect(notificationRepository.update).toHaveBeenCalledWith(notification);
    });

    it("should throw NotificationNotFoundError when notification does not exist", async () => {
        const { useCase, notificationRepository, input } = makeSut();
        notificationRepository.findById.mockResolvedValue(null);
        await expect(useCase.execute(input)).rejects.toThrow(NotificationNotFoundError);
        expect(notificationRepository.update).not.toHaveBeenCalled();
    });

    it("should not process an already sent notification", async () => {
        const { useCase, notification, emailSenderFactory, notificationRepository, input } = makeSut();
        notification.isSent.mockReturnValue(true);
        await expect(useCase.execute(input)).resolves.toEqual({ notificationId: notification.id });
        expect(notification.registerAttempt).not.toHaveBeenCalled();
        expect(emailSenderFactory.create).not.toHaveBeenCalled();
        expect(notificationRepository.update).not.toHaveBeenCalled();
    });

    it("should register an attempt for each channel", async () => {
        const channels = [NOTIFICATION_CHANNEL.EMAIL, NOTIFICATION_CHANNEL.IN_APP];
        const { useCase, notification, input } = makeSut(channels);
        await useCase.execute(input);
        expect(notification.registerAttempt).toHaveBeenCalledTimes(channels.length);
    });

    it("should mark notification as sent without sending email when there are no channels", async () => {
        const { useCase, notification, emailSenderFactory, notificationRepository, input } = makeSut([]);
        await expect(useCase.execute(input)).resolves.toEqual({ notificationId: notification.id });
        expect(emailSenderFactory.create).not.toHaveBeenCalled();
        expect(notification.markAsSent).toHaveBeenCalled();
        expect(notificationRepository.update).toHaveBeenCalledWith(notification);
    });

    it("should not send email for non-email channels", async () => {
        const { useCase, notification, resolveNotificationTemplateUseCase, emailSenderFactory, input } = makeSut([
            NOTIFICATION_CHANNEL.IN_APP,
        ]);
        await useCase.execute(input);
        expect(notification.registerAttempt).toHaveBeenCalledTimes(1);
        expect(resolveNotificationTemplateUseCase.execute).not.toHaveBeenCalled();
        expect(emailSenderFactory.create).not.toHaveBeenCalled();
    });

    it.each([
        ["template resolution", "Template resolution failed", "resolve"],
        ["email delivery", "Email delivery failed", "send"],
    ])("should mark notification as failed when %s fails", async (_, message, operation) => {
        const {
            useCase,
            resolveNotificationTemplateUseCase,
            emailSender,
            notification,
            notificationRepository,
            input,
        } = makeSut();
        if (operation === "resolve") {
            resolveNotificationTemplateUseCase.execute.mockRejectedValue(new Error(message));
        } else {
            emailSender.send.mockRejectedValue(new Error(message));
        }
        await expect(useCase.execute(input)).rejects.toThrow(message);
        expect(notification.markAsFailed).toHaveBeenCalledWith(message);
        expect(notificationRepository.update).toHaveBeenCalledWith(notification);
        expect(notification.markAsSent).not.toHaveBeenCalled();
    });

    it("should throw when email template has no subject", async () => {
        const { useCase, resolveNotificationTemplateUseCase, notification, input } = makeSut();
        resolveNotificationTemplateUseCase.execute.mockResolvedValue({
            code: "WELCOME",
            subject: "",
            body: "Hello {{name}}",
        } as Awaited<ReturnType<typeof resolveNotificationTemplateUseCase.execute>>);
        await expect(useCase.execute(input)).rejects.toThrow("Template WELCOME has no subject for EMAIL channel");
        expect(notification.markAsFailed).toHaveBeenCalledWith("Template WELCOME has no subject for EMAIL channel");
    });

    it("should throw TemplateVariableMissingError when payload variables are missing", async () => {
        const { useCase, resolveNotificationTemplateUseCase, notification, emailSenderFactory, input } = makeSut();
        resolveNotificationTemplateUseCase.execute.mockResolvedValue({
            code: "WELCOME",
            subject: "Welcome {{name}}",
            body: "Hello {{name}}, order {{orderId}}",
        } as Awaited<ReturnType<typeof resolveNotificationTemplateUseCase.execute>>);
        Object.defineProperty(notification, "payload", {
            value: { name: "John" },
            writable: true,
            configurable: true,
        });
        await expect(useCase.execute(input)).rejects.toThrow(TemplateVariableMissingError);
        expect(notification.markAsFailed).toHaveBeenCalledWith("Template variables missing");
        expect(emailSenderFactory.create).not.toHaveBeenCalled();
    });

    it("should use Unknown error when a non-Error value is thrown", async () => {
        const { useCase, resolveNotificationTemplateUseCase, notification, input } = makeSut();
        resolveNotificationTemplateUseCase.execute.mockRejectedValue("unexpected error");
        await expect(useCase.execute(input)).rejects.toBe("unexpected error");
        expect(notification.markAsFailed).toHaveBeenCalledWith("Unknown error");
    });

    it("should propagate repository errors", async () => {
        const { useCase, notificationRepository, input } = makeSut();
        notificationRepository.findById.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute(input)).rejects.toThrow("Database error");
    });

    it("should propagate errors when updating notification fails", async () => {
        const { useCase, notificationRepository, input } = makeSut();
        notificationRepository.update.mockRejectedValue(new Error("Database update failed"));
        await expect(useCase.execute(input)).rejects.toThrow("Database update failed");
    });

    it("should mark notification as failed when template rendering fails", async () => {
        const { useCase, templateRenderer, notification, input } = makeSut();
        templateRenderer.render.mockImplementation(() => {
            throw new Error("Template rendering failed");
        });
        await expect(useCase.execute(input)).rejects.toThrow("Template rendering failed");
        expect(notification.markAsFailed).toHaveBeenCalledWith("Template rendering failed");
    });
});
