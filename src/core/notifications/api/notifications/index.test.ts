import { ListNotificationsOhsUseCaseSpy, SendNotificationOhsUseCaseSpy } from "../../test-doubles";
import { NotificationApiImpl } from "./impl";
import { LOCALES, NOTIFICATION_CHANNEL, NOTIFICATION_CODES } from "./index";
import { SendNotificationDto } from "./result.dto";

jest.mock("sanitize-html", () => jest.fn((html: string) => html));

describe("NotificationApiImpl", () => {
    const makeSut = () => {
        const listNotificationsOhsUseCase = new ListNotificationsOhsUseCaseSpy();
        const sendNotificationOhsUseCase = new SendNotificationOhsUseCaseSpy();
        const notificationApi = new NotificationApiImpl(listNotificationsOhsUseCase, sendNotificationOhsUseCase);
        return { notificationApi, listNotificationsOhsUseCase, sendNotificationOhsUseCase };
    };
    const makeInput = (): SendNotificationDto => ({
        tenantId: "tenant-id",
        recipientId: "recipient-id",
        recipientEmail: "recipient@example.com",
        code: NOTIFICATION_CODES.EMAIL_VERIFICATION,
        channels: [NOTIFICATION_CHANNEL.EMAIL] as SendNotificationDto["channels"],
        payload: { name: "John Doe" },
        locale: LOCALES.ES_CO,
    });
    const makeExpectedInput = (input: SendNotificationDto) => ({
        code: input.code,
        channels: input.channels,
        payload: input.payload,
        locale: input.locale,
        ...(input.tenantId !== undefined && { tenantId: input.tenantId }),
        ...(input.recipientId !== undefined && { recipientId: input.recipientId }),
        ...(input.recipientEmail !== undefined && { recipientEmail: input.recipientEmail }),
    });

    describe("send", () => {
        it("should send the notification successfully and return its id", async () => {
            const { notificationApi, sendNotificationOhsUseCase } = makeSut();
            const input = makeInput();
            sendNotificationOhsUseCase.execute.mockResolvedValue("notification-id");
            await expect(notificationApi.send(input)).resolves.toBe("notification-id");
            expect(sendNotificationOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(sendNotificationOhsUseCase.execute).toHaveBeenCalledWith(makeExpectedInput(input));
        });

        it("should send the notification without optional properties", async () => {
            const { notificationApi, sendNotificationOhsUseCase } = makeSut();
            const input: SendNotificationDto = {
                code: NOTIFICATION_CODES.EMAIL_VERIFICATION,
                channels: [NOTIFICATION_CHANNEL.EMAIL] as SendNotificationDto["channels"],
                payload: { name: "John Doe" },
                locale: LOCALES.ES_CO,
            };
            sendNotificationOhsUseCase.execute.mockResolvedValue("notification-id");
            await expect(notificationApi.send(input)).resolves.toBe("notification-id");
            expect(sendNotificationOhsUseCase.execute).toHaveBeenCalledWith(makeExpectedInput(input));
        });

        it("should return null when notification sending returns null", async () => {
            const { notificationApi, sendNotificationOhsUseCase } = makeSut();
            sendNotificationOhsUseCase.execute.mockResolvedValue(null);
            await expect(notificationApi.send(makeInput())).resolves.toBeNull();
        });

        it("should propagate notification sending errors", async () => {
            const { notificationApi, sendNotificationOhsUseCase } = makeSut();
            const error = new Error("Failed to send notification");
            sendNotificationOhsUseCase.execute.mockRejectedValue(error);
            await expect(notificationApi.send(makeInput())).rejects.toBe(error);
        });
    });

    describe("countEmails", () => {
        it("should return the number of notifications", async () => {
            const { notificationApi, listNotificationsOhsUseCase } = makeSut();
            listNotificationsOhsUseCase.execute.mockResolvedValue([{}, {}, {}] as Awaited<
                ReturnType<typeof listNotificationsOhsUseCase.execute>
            >);
            await expect(notificationApi.countEmails()).resolves.toBe(3);
            expect(listNotificationsOhsUseCase.execute).toHaveBeenCalledTimes(1);
        });

        it("should return zero when there are no notifications", async () => {
            const { notificationApi, listNotificationsOhsUseCase } = makeSut();
            listNotificationsOhsUseCase.execute.mockResolvedValue([]);
            await expect(notificationApi.countEmails()).resolves.toBe(0);
            expect(listNotificationsOhsUseCase.execute).toHaveBeenCalledTimes(1);
        });

        it("should propagate notification listing errors", async () => {
            const { notificationApi, listNotificationsOhsUseCase } = makeSut();
            const error = new Error("Failed to list notifications");
            listNotificationsOhsUseCase.execute.mockRejectedValue(error);
            await expect(notificationApi.countEmails()).rejects.toBe(error);
        });
    });
});

describe("SendNotificationDto", () => {
    it("should create a notification result dto", () => {
        const dto = new SendNotificationDto();
        dto.tenantId = "tenant-id";
        dto.recipientId = "recipient-id";
        dto.recipientEmail = "recipient@example.com";
        dto.code = NOTIFICATION_CODES.EMAIL_VERIFICATION;
        dto.channels = [NOTIFICATION_CHANNEL.EMAIL] as SendNotificationDto["channels"];
        dto.payload = { name: "John Doe" };
        dto.locale = LOCALES.ES_CO;
        expect(dto).toEqual({
            tenantId: "tenant-id",
            recipientId: "recipient-id",
            recipientEmail: "recipient@example.com",
            code: "EMAIL_VERIFICATION",
            channels: ["EMAIL"],
            payload: { name: "John Doe" },
            locale: "es-CO",
        });
    });
});
