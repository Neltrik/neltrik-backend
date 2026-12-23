import type { DeleteCandidateResultDto } from "@/core/identity/api";
import type { IdGenerator } from "@/shared/id-generator";
import { RedisKeys } from "@/shared/redis";

import { EmailVerificationExpiredError, InvalidVerificationCodeError } from "../../../../domain/errors";
import {
    AuthenticationAccountRepositorySpy,
    CandidateApiSpy,
    KeyValueStorageProviderSpy,
} from "../../../../test-doubles";
import { VerifyCandidateRegistrationUseCase } from "./index";
import type { VerifyCandidateRegistrationInput } from "./input";
import type { PendingRegistrationData } from "./types";

const makeInput = (): VerifyCandidateRegistrationInput => ({
    email: "john.doe@example.com",
    verificationCode: "123456",
});

const makePendingData = (): PendingRegistrationData => ({
    email: "john.doe@example.com",
    passwordHash: "hashed-password",
    firstName: "John",
    lastName: "Doe",
    phone: "+573001234567",
    verificationCode: "123456",
    provider: "email-password",
});

describe("VerifyCandidateRegistrationUseCase", () => {
    const makeSut = () => {
        const candidateApi = new CandidateApiSpy();
        candidateApi.create.mockResolvedValue({ id: "candidate-id" });
        candidateApi.delete.mockResolvedValue({} as DeleteCandidateResultDto);
        const idGenerator = {
            generate: jest.fn().mockReturnValue("account-id"),
        } satisfies IdGenerator;
        const keyValueStorage = new KeyValueStorageProviderSpy();
        keyValueStorage.get.mockResolvedValue(JSON.stringify(makePendingData()));
        keyValueStorage.delete.mockResolvedValue(undefined);
        const accountRepository = new AuthenticationAccountRepositorySpy();
        accountRepository.create.mockResolvedValue(undefined);
        accountRepository.delete.mockResolvedValue(undefined);
        const useCase = new VerifyCandidateRegistrationUseCase(
            candidateApi,
            idGenerator,
            keyValueStorage,
            accountRepository,
        );
        return { useCase, candidateApi, idGenerator, keyValueStorage, accountRepository };
    };

    it("should verify candidate registration successfully", async () => {
        const { useCase, candidateApi, idGenerator, keyValueStorage, accountRepository } = makeSut();
        const input = makeInput();
        await expect(useCase.execute(input)).resolves.toBeUndefined();
        expect(keyValueStorage.get).toHaveBeenCalledTimes(1);
        expect(keyValueStorage.get).toHaveBeenCalledWith(RedisKeys.pendingRegistration(input.email));
        expect(candidateApi.create).toHaveBeenCalledTimes(1);
        expect(candidateApi.create).toHaveBeenCalledWith({
            email: input.email,
            name: "John Doe",
            phone: "+573001234567",
        });
        expect(idGenerator.generate).toHaveBeenCalledTimes(1);
        expect(accountRepository.create).toHaveBeenCalledTimes(1);
        expect(keyValueStorage.delete).toHaveBeenCalledTimes(1);
        expect(keyValueStorage.delete).toHaveBeenCalledWith(RedisKeys.pendingRegistration(input.email));
    });

    it("should verify candidate registration without phone number", async () => {
        const { useCase, candidateApi, keyValueStorage } = makeSut();
        const pendingData = makePendingData();
        delete pendingData.phone;
        keyValueStorage.get.mockResolvedValue(JSON.stringify(pendingData));
        await expect(useCase.execute(makeInput())).resolves.toBeUndefined();
        expect(candidateApi.create).toHaveBeenCalledWith({ email: pendingData.email, name: "John Doe" });
    });

    it("should verify candidate registration without password hash", async () => {
        const { candidateApi, accountRepository, idGenerator } = makeSut();
        const pendingData = { ...makePendingData(), passwordHash: null };
        const { keyValueStorage } = makeSut();
        keyValueStorage.get.mockResolvedValue(JSON.stringify(pendingData));
        const useCaseWithoutPassword = new VerifyCandidateRegistrationUseCase(
            candidateApi,
            idGenerator,
            keyValueStorage,
            accountRepository,
        );
        await expect(useCaseWithoutPassword.execute(makeInput())).resolves.toBeUndefined();
        expect(accountRepository.create).toHaveBeenCalledTimes(1);
    });

    it("should throw EmailVerificationExpiredError when pending registration does not exist", async () => {
        const { useCase, candidateApi, accountRepository, keyValueStorage } = makeSut();
        keyValueStorage.get.mockResolvedValue(null);
        await expect(useCase.execute(makeInput())).rejects.toThrow(EmailVerificationExpiredError);
        expect(candidateApi.create).not.toHaveBeenCalled();
        expect(accountRepository.create).not.toHaveBeenCalled();
        expect(keyValueStorage.delete).not.toHaveBeenCalled();
    });

    it("should throw InvalidVerificationCodeError when verification code does not match", async () => {
        const { useCase, candidateApi, accountRepository, keyValueStorage } = makeSut();
        await expect(useCase.execute({ ...makeInput(), verificationCode: "654321" })).rejects.toThrow(
            InvalidVerificationCodeError,
        );
        expect(candidateApi.create).not.toHaveBeenCalled();
        expect(accountRepository.create).not.toHaveBeenCalled();
        expect(keyValueStorage.delete).not.toHaveBeenCalled();
    });

    it("should create candidate before creating authentication account", async () => {
        const { useCase, candidateApi, accountRepository } = makeSut();
        await useCase.execute(makeInput());
        expect(candidateApi.create.mock.invocationCallOrder[0]!).toBeLessThan(
            accountRepository.create.mock.invocationCallOrder[0]!,
        );
    });

    it("should delete pending registration after successful saga execution", async () => {
        const { useCase, accountRepository, keyValueStorage } = makeSut();
        await useCase.execute(makeInput());
        expect(accountRepository.create).toHaveBeenCalledTimes(1);
        expect(keyValueStorage.delete).toHaveBeenCalledTimes(1);
        expect(accountRepository.create.mock.invocationCallOrder[0]!).toBeLessThan(
            keyValueStorage.delete.mock.invocationCallOrder[0]!,
        );
    });

    it("should compensate candidate when account creation fails", async () => {
        const { useCase, candidateApi, accountRepository, keyValueStorage } = makeSut();
        accountRepository.create.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Database error");
        expect(candidateApi.create).toHaveBeenCalledTimes(1);
        expect(candidateApi.delete).toHaveBeenCalledWith("candidate-id");
        expect(accountRepository.delete).not.toHaveBeenCalled();
        expect(keyValueStorage.delete).not.toHaveBeenCalled();
    });

    it("should not compensate candidate when candidate creation fails", async () => {
        const { useCase, candidateApi, accountRepository, keyValueStorage } = makeSut();
        candidateApi.create.mockRejectedValue(new Error("Candidate creation failed"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Candidate creation failed");
        expect(candidateApi.delete).not.toHaveBeenCalled();
        expect(accountRepository.create).not.toHaveBeenCalled();
        expect(accountRepository.delete).not.toHaveBeenCalled();
        expect(keyValueStorage.delete).not.toHaveBeenCalled();
    });

    it("should propagate candidate creation errors", async () => {
        const { useCase, candidateApi, accountRepository } = makeSut();
        candidateApi.create.mockRejectedValue(new Error("Identity service unavailable"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Identity service unavailable");
        expect(accountRepository.create).not.toHaveBeenCalled();
    });

    it("should propagate account creation errors", async () => {
        const { useCase, accountRepository, candidateApi } = makeSut();
        accountRepository.create.mockRejectedValue(new Error("Database unavailable"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Database unavailable");
        expect(candidateApi.delete).toHaveBeenCalledWith("candidate-id");
    });

    it("should propagate storage errors when retrieving pending registration", async () => {
        const { useCase, keyValueStorage, candidateApi } = makeSut();
        keyValueStorage.get.mockRejectedValue(new Error("Redis unavailable"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Redis unavailable");
        expect(candidateApi.create).not.toHaveBeenCalled();
    });

    it("should propagate storage errors when deleting pending registration", async () => {
        const { useCase, keyValueStorage, accountRepository } = makeSut();
        keyValueStorage.delete.mockRejectedValue(new Error("Redis deletion failed"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Redis deletion failed");
        expect(accountRepository.create).toHaveBeenCalledTimes(1);
        expect(keyValueStorage.delete).toHaveBeenCalledTimes(1);
    });
});
