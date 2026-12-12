import { env } from "@/config/index";
import { LOCALES, NOTIFICATION_CHANNEL, NOTIFICATION_CODES } from "@/core/notifications/api";
import { type OutboxEventRecord } from "@/shared/outbox";

import { NotificationApiSpy, TenantApiSpy, UserApiSpy } from "../../../test-doubles";
import { SendInvitationEmailOutboxHandler } from "./index";

const makeSut = () => {
    const planApi = { get: jest.fn().mockResolvedValue({ emailsPerMonth: 100 }) };
    const userApi = new UserApiSpy();
    userApi.getUserById
        .mockResolvedValueOnce({
            id: "inviter-user-id",
            firstName: "John",
            lastName: "Doe",
            email: "john@company.com",
            createdAt: new Date(),
            status: "ACTIVE",
            suspendedAt: new Date(),
            tenantId: "",
            updatedAt: new Date(),
            isPlatformAdmin: false,
        })
        .mockResolvedValue({
            id: "user-id",
            firstName: "Jane",
            lastName: "Smith",
            email: "jane@company.com",
            createdAt: new Date(),
            status: "ACTIVE",
            suspendedAt: new Date(),
            tenantId: "",
            updatedAt: new Date(),
            isPlatformAdmin: false,
        });
    const tenantApi = new TenantApiSpy();
    tenantApi.getById.mockResolvedValue({
        id: "tenant-id",
        name: "Acme Corporation",
        createdAt: new Date(),
        status: "ACTIVE",
        suspendedAt: new Date(),
        updatedAt: new Date(),
        slug: "",
        type: "CUSTOMER",
    });
    const notificationApi = new NotificationApiSpy();
    notificationApi.countEmails.mockResolvedValue(10);
    notificationApi.send.mockResolvedValue("notification-id");
    const handler = new SendInvitationEmailOutboxHandler(planApi as never, userApi, notificationApi, tenantApi);
    return { handler, planApi, userApi, tenantApi, notificationApi };
};

const makeEvent = (): OutboxEventRecord => ({
    id: "event-id",
    eventType: "SEND_INVITATION_EMAIL",
    payload: {
        membershipId: "membership-id",
        userId: "user-id",
        companyName: "Acme Corporation",
        tenantId: "tenant-id",
        inviterUserId: "inviter-user-id",
    },
    attempts: 0,
    createdAt: new Date("2026-01-15T10:30:00.000Z"),
});

describe("SendInvitationEmailOutboxHandler", () => {
    it("should have SEND_INVITATION_EMAIL as event type", () => {
        const { handler } = makeSut();
        expect(handler.eventType).toBe("SEND_INVITATION_EMAIL");
    });

    it("should send an invitation email successfully", async () => {
        const sut = makeSut();
        await sut.handler.handle(makeEvent());
        expect(sut.planApi.get).toHaveBeenCalledWith("tenant-id");
        expect(sut.notificationApi.countEmails).toHaveBeenCalledTimes(1);
        expect(sut.userApi.getUserById).toHaveBeenNthCalledWith(1, "inviter-user-id");
        expect(sut.userApi.getUserById).toHaveBeenNthCalledWith(2, "user-id");
        expect(sut.tenantApi.getById).toHaveBeenCalledWith("tenant-id");
        expect(sut.notificationApi.send).toHaveBeenCalledWith({
            tenantId: "tenant-id",
            recipientId: "user-id",
            recipientEmail: "jane@company.com",
            code: NOTIFICATION_CODES.COMPANY_INVITATION,
            channels: [NOTIFICATION_CHANNEL.EMAIL],
            locale: LOCALES.ES_CO,
            payload: {
                inviterName: "John Doe",
                companyName: "Acme Corporation",
                tenantName: "Acme Corporation",
                invitationUrl: `${env.FRONTEND_URL}/memberships/membership-id/accept`,
            },
        });
    });

    it("should not send invitation when monthly email limit is reached", async () => {
        const sut = makeSut();
        sut.planApi.get.mockResolvedValue({ emailsPerMonth: 10 });
        sut.notificationApi.countEmails.mockResolvedValue(10);
        await sut.handler.handle(makeEvent());
        expect(sut.userApi.getUserById).not.toHaveBeenCalled();
        expect(sut.tenantApi.getById).not.toHaveBeenCalled();
        expect(sut.notificationApi.send).not.toHaveBeenCalled();
    });

    it("should not count emails when monthly limit is unlimited", async () => {
        const sut = makeSut();
        sut.planApi.get.mockResolvedValue({ emailsPerMonth: null });
        await sut.handler.handle(makeEvent());
        expect(sut.notificationApi.countEmails).not.toHaveBeenCalled();
        expect(sut.notificationApi.send).toHaveBeenCalledTimes(1);
    });

    it.each([
        [
            "plan API",
            (sut: ReturnType<typeof makeSut>) => sut.planApi.get.mockRejectedValue(new Error("Plan lookup failed")),
            "Plan lookup failed",
        ],
        [
            "email count",
            (sut: ReturnType<typeof makeSut>) =>
                sut.notificationApi.countEmails.mockRejectedValue(new Error("Email count failed")),
            "Email count failed",
        ],
        [
            "inviter retrieval",
            (sut: ReturnType<typeof makeSut>) =>
                sut.userApi.getUserById.mockRejectedValue(new Error("Inviter not found")),
            "Inviter not found",
        ],
        [
            "tenant retrieval",
            (sut: ReturnType<typeof makeSut>) => sut.tenantApi.getById.mockRejectedValue(new Error("Tenant not found")),
            "Tenant not found",
        ],
        [
            "notification sending",
            (sut: ReturnType<typeof makeSut>) =>
                sut.notificationApi.send.mockRejectedValue(new Error("Notification failed")),
            "Notification failed",
        ],
    ])("should propagate %s errors", async (_source, setup, error) => {
        const sut = makeSut();
        setup(sut);
        await expect(sut.handler.handle(makeEvent())).rejects.toThrow(error);
    });
});
