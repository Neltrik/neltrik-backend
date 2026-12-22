import {
    InvalidNotificationAttemptsError,
    InvalidNotificationChannelError,
    InvalidNotificationPayloadError,
    InvalidNotificationStatusError,
    InvalidNotificationStatusTransitionError,
    NotificationCannotBeMarkedAsReadError,
    NotificationChannelsRequiredError,
    NotificationCodeRequiredError,
    NotificationLocaleRequiredError,
    NotificationRecipientEmailRequiredError,
    NotificationRecipientRequiredError,
} from "../../errors";
import {
    NOTIFICATION_CHANNEL,
    NOTIFICATION_STATUS,
    type NotificationChannel,
    type NotificationProps,
} from "../../types";
import { Notification } from "./index";

const createProps = (): NotificationProps => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return {
        id: "notification-id",
        tenantId: "tenant-id",
        recipientId: "recipient-id",
        recipientEmail: "test@example.com",
        code: "WELCOME_CODE",
        channels: [NOTIFICATION_CHANNEL.EMAIL, NOTIFICATION_CHANNEL.IN_APP],
        payload: { key: "value" },
        locale: "es",
        status: NOTIFICATION_STATUS.PENDING,
        attempts: 0,
        lastError: null,
        sentAt: null,
        readAt: null,
        createdAt,
        updatedAt: createdAt,
    };
};

describe("Notification", () => {
    it("should create a notification", () => {
        const props = createProps();
        const { status: _s, attempts: _a, lastError: _l, sentAt: _sa, readAt: _ra, updatedAt: _u, ...rest } = props;
        const notification = Notification.create(rest);
        expect(notification).toMatchObject({
            id: props.id,
            tenantId: props.tenantId,
            recipientId: props.recipientId,
            recipientEmail: props.recipientEmail,
            code: props.code,
            channels: props.channels,
            payload: props.payload,
            locale: props.locale,
            status: NOTIFICATION_STATUS.PENDING,
            attempts: 0,
            lastError: null,
            sentAt: null,
            readAt: null,
            createdAt: props.createdAt,
            updatedAt: props.createdAt,
        });
    });

    it("should restore a notification preserving its properties", () => {
        const props = createProps();
        const notification = Notification.restore(props);
        expect(notification).toBeInstanceOf(Notification);
        expect(notification.id).toBe(props.id);
        expect(notification.status).toBe(props.status);
        expect(notification.attempts).toBe(props.attempts);
        expect(notification.lastError).toBe(props.lastError);
        expect(notification.sentAt).toBe(props.sentAt);
        expect(notification.readAt).toBe(props.readAt);
    });

    it("should expose all properties through getters", () => {
        const props = createProps();
        const notification = Notification.restore(props);
        expect(notification.id).toBe(props.id);
        expect(notification.tenantId).toBe(props.tenantId);
        expect(notification.recipientId).toBe(props.recipientId);
        expect(notification.recipientEmail).toBe(props.recipientEmail);
        expect(notification.code).toBe(props.code);
        expect(notification.channels).toEqual(props.channels);
        expect(notification.payload).toEqual(props.payload);
        expect(notification.locale).toBe(props.locale);
        expect(notification.status).toBe(props.status);
        expect(notification.attempts).toBe(props.attempts);
        expect(notification.lastError).toBe(props.lastError);
        expect(notification.sentAt).toBe(props.sentAt);
        expect(notification.readAt).toBe(props.readAt);
        expect(notification.createdAt).toBe(props.createdAt);
        expect(notification.updatedAt).toBe(props.updatedAt);
    });

    it("should allow recipientEmail without recipientId", () => {
        const notification = Notification.restore({ ...createProps(), recipientId: null });
        expect(notification.recipientId).toBeNull();
    });

    it("should allow recipientId without recipientEmail when EMAIL channel is absent", () => {
        const notification = Notification.restore({
            ...createProps(),
            recipientEmail: null,
            channels: [NOTIFICATION_CHANNEL.IN_APP],
        });
        expect(notification.recipientEmail).toBeNull();
    });
});

describe("Validations", () => {
    it.each([
        ["missing recipient", { recipientId: null, recipientEmail: null }, NotificationRecipientRequiredError],
        ["empty recipient", { recipientId: "", recipientEmail: null }, NotificationRecipientRequiredError],
        ["empty code", { code: "" }, NotificationCodeRequiredError],
        ["empty channels", { channels: [] }, NotificationChannelsRequiredError],
        [
            "missing email",
            { recipientEmail: null, channels: [NOTIFICATION_CHANNEL.EMAIL] },
            NotificationRecipientEmailRequiredError,
        ],
        ["empty locale", { locale: "" }, NotificationLocaleRequiredError],
    ])("should throw the expected error when %s", (_, overrides, error) => {
        expect(() => Notification.restore({ ...createProps(), ...overrides })).toThrow(error);
    });

    it("should throw InvalidNotificationChannelError when channel is invalid", () => {
        const invalidChannel = "INVALID_CHANNEL" as unknown as NotificationChannel;
        expect(() => Notification.restore({ ...createProps(), channels: [invalidChannel] })).toThrow(
            InvalidNotificationChannelError,
        );
    });

    it.each([
        ["null", null],
        ["array", []],
        ["string", "string"],
        ["number", 123],
    ])("should throw InvalidNotificationPayloadError when payload is %s", (_, payload) => {
        // @ts-expect-error Testing invalid payload types
        expect(() => Notification.restore({ ...createProps(), payload })).toThrow(InvalidNotificationPayloadError);
    });

    it("should throw InvalidNotificationStatusError when status is invalid", () => {
        // @ts-expect-error Testing invalid status
        expect(() => Notification.restore({ ...createProps(), status: "INVALID_STATUS" })).toThrow(
            InvalidNotificationStatusError,
        );
    });

    it.each([
        ["negative", -1],
        ["decimal", 1.5],
        ["NaN", Number.NaN],
        ["infinity", Number.POSITIVE_INFINITY],
    ])("should throw InvalidNotificationAttemptsError when attempts is %s", (_, attempts) => {
        expect(() => Notification.restore({ ...createProps(), attempts })).toThrow(InvalidNotificationAttemptsError);
    });
});

describe("Mutations & State Transitions", () => {
    it("should register an attempt and update updatedAt", () => {
        const notification = Notification.restore(createProps());
        notification.registerAttempt();
        expect(notification.attempts).toBe(1);
        expect(notification.updatedAt).toBeInstanceOf(Date);
    });

    it("should mark notification as sent", () => {
        const notification = Notification.restore(createProps());
        notification.markAsSent();
        expect(notification.status).toBe(NOTIFICATION_STATUS.SENT);
        expect(notification.sentAt).toBeInstanceOf(Date);
        expect(notification.updatedAt).toBeInstanceOf(Date);
    });

    it("should throw InvalidNotificationStatusTransitionError when marking as sent twice", () => {
        const notification = Notification.restore({ ...createProps(), status: NOTIFICATION_STATUS.SENT });
        expect(() => notification.markAsSent()).toThrow(InvalidNotificationStatusTransitionError);
    });

    it("should mark notification as failed", () => {
        const notification = Notification.restore(createProps());
        notification.markAsFailed("Network timeout");
        expect(notification.status).toBe(NOTIFICATION_STATUS.FAILED);
        expect(notification.lastError).toBe("Network timeout");
        expect(notification.updatedAt).toBeInstanceOf(Date);
    });

    it("should throw InvalidNotificationStatusTransitionError when marking as failed if already sent", () => {
        const notification = Notification.restore({ ...createProps(), status: NOTIFICATION_STATUS.SENT });
        expect(() => notification.markAsFailed("Error")).toThrow(InvalidNotificationStatusTransitionError);
    });

    it("should mark notification as read", () => {
        const notification = Notification.restore({ ...createProps(), channels: [NOTIFICATION_CHANNEL.IN_APP] });
        expect(notification.canBeMarkedAsRead()).toBe(true);
        notification.markAsRead();
        expect(notification.readAt).toBeInstanceOf(Date);
        expect(notification.updatedAt).toBeInstanceOf(Date);
    });

    it("should do nothing if notification is already read", () => {
        const readAt = new Date("2025-01-01T01:00:00.000Z");
        const notification = Notification.restore({
            ...createProps(),
            channels: [NOTIFICATION_CHANNEL.IN_APP],
            readAt,
        });
        notification.markAsRead();
        expect(notification.readAt).toBe(readAt);
    });

    it("should throw NotificationCannotBeMarkedAsReadError without IN_APP channel", () => {
        const notification = Notification.restore({ ...createProps(), channels: [NOTIFICATION_CHANNEL.EMAIL] });
        expect(notification.canBeMarkedAsRead()).toBe(false);
        expect(() => notification.markAsRead()).toThrow(NotificationCannotBeMarkedAsReadError);
    });
});

describe("Notification helpers", () => {
    it.each([
        [NOTIFICATION_STATUS.PENDING, true, false, false],
        [NOTIFICATION_STATUS.SENT, false, true, false],
        [NOTIFICATION_STATUS.FAILED, false, false, true],
    ])("should identify notification status", (status, pending, sent, failed) => {
        const notification = Notification.restore({ ...createProps(), status });
        expect(notification.isPending()).toBe(pending);
        expect(notification.isSent()).toBe(sent);
        expect(notification.isFailed()).toBe(failed);
    });

    it("should check if channel is included", () => {
        const notification = Notification.restore({ ...createProps(), channels: [NOTIFICATION_CHANNEL.EMAIL] });
        expect(notification.includesChannel(NOTIFICATION_CHANNEL.EMAIL)).toBe(true);
        expect(notification.includesChannel(NOTIFICATION_CHANNEL.IN_APP)).toBe(false);
    });

    it("should return false when notification is already read", () => {
        const notification = Notification.restore({
            ...createProps(),
            channels: [NOTIFICATION_CHANNEL.IN_APP],
            readAt: new Date(),
        });
        expect(notification.canBeMarkedAsRead()).toBe(false);
    });
});
