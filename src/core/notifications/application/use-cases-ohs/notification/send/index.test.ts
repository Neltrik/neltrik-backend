import type { IdGenerator } from "@/shared/id-generator";
import type { JobScheduler } from "@/shared/jobs";

import { NOTIFICATION_CODE_CATEGORIES } from "../../../../domain/catalogs";
import type { NotificationRepository } from "../../../../domain/interfaces";
import {
    NOTIFICATION_CATEGORY,
    NOTIFICATION_CHANNEL,
    SEND_NOTIFICATION_JOB,
    SEND_NOTIFICATION_QUEUE,
} from "../../../../domain/types";
import { TenantApiSpy } from "../../../../test-doubles";
import type {
    ResolveNotificationPreferenceInternalUseCase,
    ResolveNotificationTemplateInternalUseCase,
} from "../../../use-cases-internal";
import { SendNotificationOhsUseCase } from "./index";
import type { SendNotificationOhsInput } from "./input";

jest.mock("sanitize-html", () => jest.fn((html: string) => html));

const makeInput = (overrides: Partial<SendNotificationOhsInput> = {}): SendNotificationOhsInput => ({
    tenantId: "tenant-id",
    recipientId: "recipient-id",
    recipientEmail: "john@company.com",
    code: "EMAIL_VERIFICATION",
    channels: [NOTIFICATION_CHANNEL.EMAIL],
    payload: { name: "John" },
    locale: "en",
    ...overrides,
});

describe("SendNotificationOhsUseCase", () => {
    const makeSut = () => {
        const tenantApi = new TenantApiSpy();
        tenantApi.validate.mockResolvedValue(undefined);
        const generateMock = jest.fn().mockReturnValue("notification-id");
        const idGenerator = { generate: generateMock } satisfies IdGenerator;
        const enqueueMock = jest.fn().mockResolvedValue(undefined);
        const jobScheduler = { enqueue: enqueueMock } as unknown as JobScheduler;
        const createMock = jest.fn().mockResolvedValue(undefined);
        const notificationRepository = { create: createMock } as unknown as NotificationRepository;
        const resolveTemplateMock = jest.fn().mockResolvedValue(undefined);
        const resolveNotificationTemplateUseCase = {
            execute: resolveTemplateMock,
        } as unknown as ResolveNotificationTemplateInternalUseCase;
        const resolvePreferenceMock = jest.fn().mockResolvedValue(true);
        const resolveNotificationPreferenceUseCase = {
            execute: resolvePreferenceMock,
        } as unknown as ResolveNotificationPreferenceInternalUseCase;
        const useCase = new SendNotificationOhsUseCase(
            tenantApi,
            idGenerator,
            jobScheduler,
            notificationRepository,
            resolveNotificationPreferenceUseCase,
            resolveNotificationTemplateUseCase,
        );
        return {
            useCase,
            tenantApi,
            generateMock,
            enqueueMock,
            createMock,
            resolveTemplateMock,
            resolvePreferenceMock,
        };
    };

    it("should create a notification and enqueue the job", async () => {
        const { useCase, tenantApi, generateMock, enqueueMock, createMock, resolveTemplateMock } = makeSut();
        const input = makeInput();
        await expect(useCase.execute(input)).resolves.toBe("notification-id");
        expect(tenantApi.validate).toHaveBeenCalledWith(input.tenantId);
        expect(generateMock).toHaveBeenCalledTimes(1);
        expect(resolveTemplateMock).toHaveBeenCalledWith({
            code: input.code,
            channel: NOTIFICATION_CHANNEL.EMAIL,
            locale: input.locale,
            tenantId: input.tenantId,
        });
        expect(createMock).toHaveBeenCalledWith(
            expect.objectContaining({
                id: "notification-id",
                tenantId: input.tenantId,
                recipientId: input.recipientId,
                recipientEmail: input.recipientEmail,
                code: input.code,
                channels: input.channels,
                payload: input.payload,
                locale: input.locale,
            }),
        );
        expect(enqueueMock).toHaveBeenCalledWith(
            SEND_NOTIFICATION_QUEUE,
            SEND_NOTIFICATION_JOB,
            { notificationId: "notification-id" },
            { attempts: 3, backoff: { type: "exponential", delayMs: 5000 }, removeOnComplete: 100, removeOnFail: 1000 },
        );
    });

    it("should throw an error when neither recipientId nor recipientEmail is provided", async () => {
        const { useCase, tenantApi, generateMock, createMock, enqueueMock } = makeSut();
        await expect(
            useCase.execute(
                makeInput({ recipientId: null as unknown as string, recipientEmail: null as unknown as string }),
            ),
        ).rejects.toThrow("At least one of recipientId or recipientEmail must be provided");
        expect(tenantApi.validate).not.toHaveBeenCalled();
        expect(generateMock).not.toHaveBeenCalled();
        expect(createMock).not.toHaveBeenCalled();
        expect(enqueueMock).not.toHaveBeenCalled();
    });

    it("should skip tenant validation and preferences when tenantId is not provided", async () => {
        const { useCase, tenantApi, resolvePreferenceMock, resolveTemplateMock, createMock } = makeSut();
        await useCase.execute(makeInput({ tenantId: null as unknown as string, code: "WELCOME" }));
        expect(tenantApi.validate).not.toHaveBeenCalled();
        expect(resolvePreferenceMock).not.toHaveBeenCalled();
        expect(resolveTemplateMock).toHaveBeenCalledWith({
            code: "WELCOME",
            channel: NOTIFICATION_CHANNEL.EMAIL,
            locale: "en",
            tenantId: null,
        });
        expect(createMock).toHaveBeenCalledWith(expect.objectContaining({ tenantId: null }));
    });

    it("should resolve a template for each channel", async () => {
        const { useCase, resolveTemplateMock } = makeSut();
        const input = makeInput({ channels: [NOTIFICATION_CHANNEL.EMAIL, NOTIFICATION_CHANNEL.IN_APP] });
        await useCase.execute(input);
        expect(resolveTemplateMock).toHaveBeenCalledTimes(2);
        expect(resolveTemplateMock).toHaveBeenNthCalledWith(1, {
            code: input.code,
            channel: NOTIFICATION_CHANNEL.EMAIL,
            locale: input.locale,
            tenantId: input.tenantId,
        });
        expect(resolveTemplateMock).toHaveBeenNthCalledWith(2, {
            code: input.code,
            channel: NOTIFICATION_CHANNEL.IN_APP,
            locale: input.locale,
            tenantId: input.tenantId,
        });
    });

    it("should return null when no channels are provided", async () => {
        const { useCase, resolveTemplateMock, generateMock, createMock, enqueueMock } = makeSut();
        await expect(useCase.execute(makeInput({ channels: [] }))).resolves.toBeNull();
        expect(resolveTemplateMock).not.toHaveBeenCalled();
        expect(generateMock).not.toHaveBeenCalled();
        expect(createMock).not.toHaveBeenCalled();
        expect(enqueueMock).not.toHaveBeenCalled();
    });

    it("should include only channels with accepted preferences", async () => {
        const { useCase, resolvePreferenceMock, resolveTemplateMock, createMock } = makeSut();
        resolvePreferenceMock.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
        await useCase.execute(
            makeInput({ code: "WELCOME", channels: [NOTIFICATION_CHANNEL.EMAIL, NOTIFICATION_CHANNEL.IN_APP] }),
        );
        expect(resolvePreferenceMock).toHaveBeenCalledTimes(2);
        expect(resolvePreferenceMock).toHaveBeenCalledWith({
            ownerId: "recipient-id",
            channel: NOTIFICATION_CHANNEL.EMAIL,
            category: NOTIFICATION_CATEGORY.MARKETING,
        });
        expect(createMock).toHaveBeenCalledWith(expect.objectContaining({ channels: [NOTIFICATION_CHANNEL.EMAIL] }));
        expect(resolveTemplateMock).toHaveBeenCalledTimes(1);
    });

    it("should return null when no channels are allowed", async () => {
        const { useCase, resolvePreferenceMock, resolveTemplateMock, generateMock, createMock, enqueueMock } =
            makeSut();
        resolvePreferenceMock.mockResolvedValue(false);
        await expect(useCase.execute(makeInput({ code: "WELCOME" }))).resolves.toBeNull();
        expect(resolvePreferenceMock).toHaveBeenCalledTimes(1);
        expect(resolveTemplateMock).not.toHaveBeenCalled();
        expect(generateMock).not.toHaveBeenCalled();
        expect(createMock).not.toHaveBeenCalled();
        expect(enqueueMock).not.toHaveBeenCalled();
    });

    it("should skip preferences for transactional notifications", async () => {
        const { useCase, resolvePreferenceMock } = makeSut();
        const code = (
            Object.keys(NOTIFICATION_CODE_CATEGORIES) as Array<keyof typeof NOTIFICATION_CODE_CATEGORIES>
        ).find((key) => NOTIFICATION_CODE_CATEGORIES[key] === NOTIFICATION_CATEGORY.TRANSACTIONAL);
        if (!code) {
            throw new Error("Missing transactional notification code in catalog");
        }
        await useCase.execute(makeInput({ code }));
        expect(resolvePreferenceMock).not.toHaveBeenCalled();
    });

    it("should skip preferences when recipientId is not provided", async () => {
        const { useCase, resolvePreferenceMock, createMock } = makeSut();
        await useCase.execute(makeInput({ code: "WELCOME", recipientId: null as unknown as string }));
        expect(resolvePreferenceMock).not.toHaveBeenCalled();
        expect(createMock).toHaveBeenCalledWith(expect.objectContaining({ recipientId: null }));
    });

    it.each([
        ["tenant validation", "Tenant validation failed", "tenant"],
        ["preference resolution", "Preference resolution failed", "preference"],
        ["template resolution", "Template not found", "template"],
        ["repository", "Database error", "repository"],
        ["scheduler", "Queue error", "scheduler"],
    ])("should propagate %s errors", async (_, message, dependency) => {
        const { useCase, tenantApi, resolvePreferenceMock, resolveTemplateMock, createMock, enqueueMock } = makeSut();
        const mocks = {
            tenant: tenantApi.validate,
            preference: resolvePreferenceMock,
            template: resolveTemplateMock,
            repository: createMock,
            scheduler: enqueueMock,
        };
        mocks[dependency as keyof typeof mocks].mockRejectedValue(new Error(message));
        const input = dependency === "preference" ? makeInput({ code: "WELCOME" }) : makeInput();
        await expect(useCase.execute(input)).rejects.toThrow(message);
        if (dependency === "repository") {
            expect(enqueueMock).not.toHaveBeenCalled();
        }
        if (dependency === "template") {
            expect(createMock).not.toHaveBeenCalled();
        }
        if (dependency === "tenant" || dependency === "preference") {
            expect(createMock).not.toHaveBeenCalled();
        }
    });

    it("should create the notification before enqueueing the job", async () => {
        const { useCase, createMock, enqueueMock } = makeSut();
        const order: string[] = [];
        createMock.mockImplementation(() => {
            order.push("create");
            return Promise.resolve(undefined);
        });
        enqueueMock.mockImplementation(() => {
            order.push("enqueue");
            return Promise.resolve(undefined);
        });
        await useCase.execute(makeInput());
        expect(order).toEqual(["create", "enqueue"]);
    });

    it("should create the notification with recipientEmail as null when it is not provided", async () => {
        const { useCase, createMock } = makeSut();
        await useCase.execute(
            makeInput({ recipientEmail: null as unknown as string, channels: [NOTIFICATION_CHANNEL.IN_APP] }),
        );
        expect(createMock).toHaveBeenCalledWith(
            expect.objectContaining({ recipientEmail: null, channels: [NOTIFICATION_CHANNEL.IN_APP] }),
        );
    });
});
