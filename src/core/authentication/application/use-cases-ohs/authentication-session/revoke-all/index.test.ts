import { AuthenticationAccount } from "../../../../domain/entities";
import { AuthenticationAccountNotFoundError } from "../../../../domain/errors";
import { PasswordHash } from "../../../../domain/value-objects";
import { AuthenticationAccountRepositorySpy, AuthenticationSessionRepositorySpy } from "../../../../test-doubles";
import { RevokeAllSessionsOhsUseCase } from "./index";

describe("RevokeAllSessionsOhsUseCase", () => {
    const makeSut = () => {
        const account = AuthenticationAccount.create({
            id: "account-id",
            userId: "user-id",
            email: "john@company.com",
            provider: "email-password",
            createdAt: new Date(),
            passwordHash: PasswordHash.create("hashed-password"),
            updatedAt: new Date(),
        });
        const accountRepository = new AuthenticationAccountRepositorySpy();
        accountRepository.findByUserId.mockResolvedValue(account);
        const sessionRepository = new AuthenticationSessionRepositorySpy();
        const useCase = new RevokeAllSessionsOhsUseCase(accountRepository, sessionRepository);
        return { useCase, accountRepository, sessionRepository, account };
    };

    it("should revoke all sessions successfully", async () => {
        const { useCase, accountRepository, sessionRepository } = makeSut();
        await expect(useCase.execute("user-id")).resolves.toBeUndefined();
        expect(accountRepository.findByUserId).toHaveBeenCalledTimes(1);
        expect(accountRepository.findByUserId).toHaveBeenCalledWith("user-id");
        expect(sessionRepository.revokeAll).toHaveBeenCalledTimes(1);
        expect(sessionRepository.revokeAll).toHaveBeenCalledWith("account-id");
    });

    it("should throw AuthenticationAccountNotFoundError when account does not exist", async () => {
        const { useCase, accountRepository, sessionRepository } = makeSut();
        accountRepository.findByUserId.mockResolvedValue(null);
        await expect(useCase.execute("user-id")).rejects.toThrow(AuthenticationAccountNotFoundError);
        expect(accountRepository.findByUserId).toHaveBeenCalledTimes(1);
        expect(accountRepository.findByUserId).toHaveBeenCalledWith("user-id");
        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();
    });

    it("should pass the user id to findByUserId", async () => {
        const { useCase, accountRepository } = makeSut();
        await useCase.execute("custom-user-id");
        expect(accountRepository.findByUserId).toHaveBeenCalledWith("custom-user-id");
    });

    it("should pass the authentication account id to revokeAll", async () => {
        const { useCase, sessionRepository } = makeSut();
        await useCase.execute("user-id");
        expect(sessionRepository.revokeAll).toHaveBeenCalledWith("account-id");
    });

    it("should propagate account repository errors", async () => {
        const { useCase, accountRepository, sessionRepository } = makeSut();
        accountRepository.findByUserId.mockRejectedValue(new Error("Account lookup failed"));
        await expect(useCase.execute("user-id")).rejects.toThrow("Account lookup failed");
        expect(accountRepository.findByUserId).toHaveBeenCalledTimes(1);
        expect(accountRepository.findByUserId).toHaveBeenCalledWith("user-id");
        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();
    });

    it("should propagate session repository errors", async () => {
        const { useCase, sessionRepository } = makeSut();
        sessionRepository.revokeAll.mockRejectedValue(new Error("Session revoke failed"));
        await expect(useCase.execute("user-id")).rejects.toThrow("Session revoke failed");
        expect(sessionRepository.revokeAll).toHaveBeenCalledTimes(1);
        expect(sessionRepository.revokeAll).toHaveBeenCalledWith("account-id");
    });

    it("should not revoke sessions when account lookup fails", async () => {
        const { useCase, accountRepository, sessionRepository } = makeSut();
        accountRepository.findByUserId.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute("user-id")).rejects.toThrow("Database error");
        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();
    });

    it("should not revoke sessions when account does not exist", async () => {
        const { useCase, accountRepository, sessionRepository } = makeSut();
        accountRepository.findByUserId.mockResolvedValue(null);
        await expect(useCase.execute("user-id")).rejects.toThrow(AuthenticationAccountNotFoundError);
        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();
    });
});
