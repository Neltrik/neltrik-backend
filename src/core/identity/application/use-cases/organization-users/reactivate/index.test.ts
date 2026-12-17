import { RESOURCE_STATUS } from "@/types/index";

import { OrganizationUser } from "../../../../domain/entities";
import { UserAlreadyActiveError, UserNotFoundError } from "../../../../domain/errors";
import { Email } from "../../../../domain/value-objects/email";
import { OrganizationUserRepositorySpy } from "../../../../test-doubles";
import { ReactivateOrganizationUserUseCase } from "./index";

const makeUser = () => {
    const user = OrganizationUser.create({
        id: "user-id",
        firstName: "Omar",
        lastName: "Vargas",
        email: Email.create("omar@gmail.com"),
        tenantId: "tenant-id",
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
        updatedAt: new Date("2025-01-01T00:00:00.000Z"),
        suspendedAt: null,
        isPlatformAdmin: false,
    });
    user.suspend();
    return user;
};

describe("ReactivateOrganizationUserUseCase", () => {
    const makeSut = () => {
        const userRepository = new OrganizationUserRepositorySpy();
        userRepository.get.mockResolvedValue(makeUser());
        userRepository.update.mockResolvedValue(undefined);
        const useCase = new ReactivateOrganizationUserUseCase(userRepository);
        return { useCase, userRepository };
    };

    it("should reactivate a user successfully", async () => {
        const { useCase, userRepository } = makeSut();
        await useCase.execute("user-id");
        expect(userRepository.get).toHaveBeenCalledTimes(1);
        expect(userRepository.get).toHaveBeenCalledWith("user-id");
        expect(userRepository.update).toHaveBeenCalledTimes(1);
        const updatedUser = userRepository.update.mock.calls[0]![0];
        expect(updatedUser.id).toBe("user-id");
        expect(updatedUser.status).toBe(RESOURCE_STATUS.ACTIVE);
        expect(updatedUser.suspendedAt).toBeNull();
        expect(updatedUser.updatedAt).toBeInstanceOf(Date);
    });

    it("should throw UserNotFoundError when user does not exist", async () => {
        const { useCase, userRepository } = makeSut();
        userRepository.get.mockResolvedValue(null);
        await expect(useCase.execute("user-id")).rejects.toThrow(UserNotFoundError);
        expect(userRepository.get).toHaveBeenCalledWith("user-id");
        expect(userRepository.update).not.toHaveBeenCalled();
    });

    it("should propagate UserAlreadyActiveError when user is already active", async () => {
        const { useCase, userRepository } = makeSut();
        const user = OrganizationUser.create({
            id: "user-id",
            firstName: "Omar",
            lastName: "Vargas",
            email: Email.create("omar@gmail.com"),
            tenantId: "tenant-id",
            createdAt: new Date("2025-01-01T00:00:00.000Z"),
            updatedAt: new Date("2025-01-01T00:00:00.000Z"),
            suspendedAt: null,
            isPlatformAdmin: false,
        });
        userRepository.get.mockResolvedValue(user);
        await expect(useCase.execute("user-id")).rejects.toThrow(UserAlreadyActiveError);
        expect(userRepository.update).not.toHaveBeenCalled();
    });

    it("should propagate repository errors when getting user", async () => {
        const { useCase, userRepository } = makeSut();
        userRepository.get.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute("user-id")).rejects.toThrow("Database error");
        expect(userRepository.update).not.toHaveBeenCalled();
    });

    it("should propagate repository errors when updating user", async () => {
        const { useCase, userRepository } = makeSut();
        userRepository.update.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute("user-id")).rejects.toThrow("Database error");
        expect(userRepository.update).toHaveBeenCalledTimes(1);
    });
});
