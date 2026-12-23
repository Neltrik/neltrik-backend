import { LOCALES, NOTIFICATION_CHANNEL, NOTIFICATION_CODES } from "@/core/notifications/api";
import { RedisKeys } from "@/shared/redis";

import {
    CandidateApiSpy,
    HasherSpy,
    KeyValueStorageProviderSpy,
    NotificationApiSpy,
    SecureCodeGeneratorProviderSpy,
} from "../../../../test-doubles";
import { RequestCandidateRegistrationUseCase } from "./index";
import type { RequestCandidateRegistrationInput } from "./input";

const makeInput = (): RequestCandidateRegistrationInput => ({
    email: "john.doe@example.com",
    password: "Password123",
    firstName: "John",
    lastName: "Doe",
    phone: "+573001234567",
    provider: "LOCAL",
});

describe("RequestCandidateRegistrationUseCase", () => {
    const makeSut = () => {
        const candidateApi = new CandidateApiSpy();
        candidateApi.validateEmailAvailability.mockResolvedValue(undefined);
        const passwordHasher = new HasherSpy();
        passwordHasher.hash.mockResolvedValue("hashed-password");
        const codeGenerator = new SecureCodeGeneratorProviderSpy();
        codeGenerator.generate.mockReturnValue("123456");
        const keyValueStorage = new KeyValueStorageProviderSpy();
        keyValueStorage.set.mockResolvedValue(undefined);
        const notificationApi = new NotificationApiSpy();
        notificationApi.send.mockResolvedValue("notification-id");
        const useCase = new RequestCandidateRegistrationUseCase(
            candidateApi,
            notificationApi,
            keyValueStorage,
            passwordHasher,
            codeGenerator,
        );
        return { useCase, candidateApi, passwordHasher, codeGenerator, keyValueStorage, notificationApi };
    };

    it("should request candidate registration successfully", async () => {
        const { useCase, candidateApi, passwordHasher, codeGenerator, keyValueStorage, notificationApi } = makeSut();
        const input = makeInput();
        await expect(useCase.execute(input)).resolves.toBeUndefined();
        expect(candidateApi.validateEmailAvailability).toHaveBeenCalledTimes(1);
        expect(candidateApi.validateEmailAvailability).toHaveBeenCalledWith(input.email);
        expect(passwordHasher.hash).toHaveBeenCalledTimes(1);
        expect(passwordHasher.hash).toHaveBeenCalledWith(input.password);
        expect(codeGenerator.generate).toHaveBeenCalledTimes(1);
        expect(keyValueStorage.set).toHaveBeenCalledTimes(1);
        expect(keyValueStorage.set).toHaveBeenCalledWith(
            RedisKeys.pendingRegistration(input.email),
            JSON.stringify({
                email: input.email,
                passwordHash: "hashed-password",
                firstName: input.firstName,
                lastName: input.lastName,
                phone: input.phone,
                verificationCode: "123456",
                provider: input.provider,
            }),
            900,
        );

        expect(notificationApi.send).toHaveBeenCalledTimes(1);
        expect(notificationApi.send).toHaveBeenCalledWith({
            recipientEmail: input.email,
            code: NOTIFICATION_CODES.EMAIL_VERIFICATION,
            channels: [NOTIFICATION_CHANNEL.EMAIL],
            payload: { firstName: input.firstName, lastName: input.lastName, verificationCode: "123456" },
            locale: LOCALES.ES_CO,
        });
    });

    it("should register without phone number", async () => {
        const { useCase, keyValueStorage, notificationApi } = makeSut();
        const input = makeInput();
        delete input.phone;
        await expect(useCase.execute(input)).resolves.toBeUndefined();
        expect(keyValueStorage.set).toHaveBeenCalledWith(
            RedisKeys.pendingRegistration(input.email),
            JSON.stringify({
                email: input.email,
                passwordHash: "hashed-password",
                firstName: input.firstName,
                lastName: input.lastName,
                phone: null,
                verificationCode: "123456",
                provider: input.provider,
            }),
            900,
        );
        expect(notificationApi.send).toHaveBeenCalledTimes(1);
    });

    it("should validate email availability before hashing the password", async () => {
        const { useCase, candidateApi, passwordHasher } = makeSut();
        await useCase.execute(makeInput());
        expect(candidateApi.validateEmailAvailability).toHaveBeenCalledTimes(1);
        expect(passwordHasher.hash).toHaveBeenCalledTimes(1);
        expect(candidateApi.validateEmailAvailability.mock.invocationCallOrder[0]!).toBeLessThan(
            passwordHasher.hash.mock.invocationCallOrder[0]!,
        );
    });

    it("should hash the password before generating the verification code", async () => {
        const { useCase, passwordHasher, codeGenerator } = makeSut();
        await useCase.execute(makeInput());
        expect(passwordHasher.hash.mock.invocationCallOrder[0]!).toBeLessThan(
            codeGenerator.generate.mock.invocationCallOrder[0]!,
        );
    });

    it("should generate verification code before storing pending registration", async () => {
        const { useCase, codeGenerator, keyValueStorage } = makeSut();
        await useCase.execute(makeInput());
        expect(codeGenerator.generate.mock.invocationCallOrder[0]!).toBeLessThan(
            keyValueStorage.set.mock.invocationCallOrder[0]!,
        );
    });

    it("should store pending registration before sending notification", async () => {
        const { useCase, keyValueStorage, notificationApi } = makeSut();
        await useCase.execute(makeInput());
        expect(keyValueStorage.set.mock.invocationCallOrder[0]!).toBeLessThan(
            notificationApi.send.mock.invocationCallOrder[0]!,
        );
    });

    it("should propagate email availability validation errors", async () => {
        const { useCase, candidateApi, passwordHasher, codeGenerator, keyValueStorage, notificationApi } = makeSut();
        candidateApi.validateEmailAvailability.mockRejectedValue(new Error("Email already exists"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Email already exists");
        expect(passwordHasher.hash).not.toHaveBeenCalled();
        expect(codeGenerator.generate).not.toHaveBeenCalled();
        expect(keyValueStorage.set).not.toHaveBeenCalled();
        expect(notificationApi.send).not.toHaveBeenCalled();
    });

    it("should propagate password hashing errors", async () => {
        const { useCase, passwordHasher, codeGenerator, keyValueStorage, notificationApi } = makeSut();
        passwordHasher.hash.mockRejectedValue(new Error("Password hashing failed"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Password hashing failed");
        expect(codeGenerator.generate).not.toHaveBeenCalled();
        expect(keyValueStorage.set).not.toHaveBeenCalled();
        expect(notificationApi.send).not.toHaveBeenCalled();
    });

    it("should propagate storage errors", async () => {
        const { useCase, keyValueStorage, notificationApi } = makeSut();
        keyValueStorage.set.mockRejectedValue(new Error("Redis error"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Redis error");
        expect(notificationApi.send).not.toHaveBeenCalled();
    });

    it("should propagate notification errors", async () => {
        const { useCase, keyValueStorage, notificationApi } = makeSut();
        notificationApi.send.mockRejectedValue(new Error("Notification failed"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Notification failed");
        expect(keyValueStorage.set).toHaveBeenCalledTimes(1);
        expect(notificationApi.send).toHaveBeenCalledTimes(1);
    });
});
