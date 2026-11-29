import { RESOURCE_STATUS } from "@/types/index";

import { User } from "../../../../domain/entities";
import { UserNotFoundError } from "../../../../domain/errors";
import { Email } from "../../../../domain/value-objects";
import { UserRepositorySpy } from "../../../../test-doubles";
import { GetUserByIdOhsUseCase } from "./index";

const makeUser = () =>
    User.create({
        id: "user-id",
        firstName: "John",
        lastName: "Doe",
        email: Email.create("john.doe@example.com"),
        tenantId: "tenant-id",
        suspendedAt: null,
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
        updatedAt: new Date("2025-01-01T00:00:00.000Z"),
    });

describe("GetUserByIdOhsUseCase", () => {
    const makeSut = () => {
        const userRepository = new UserRepositorySpy();
        userRepository.get.mockResolvedValue(makeUser());
        const useCase = new GetUserByIdOhsUseCase(userRepository);
        return { useCase, userRepository };
    };

    it("should return user details successfully", async () => {
        const { useCase, userRepository } = makeSut();
        const result = await useCase.execute("user-id");
        expect(userRepository.get).toHaveBeenCalledTimes(1);
        expect(userRepository.get).toHaveBeenCalledWith("user-id");
        expect(result).toEqual({
            id: "user-id",
            firstName: "John",
            lastName: "Doe",
            email: Email.create("john.doe@example.com"),
            tenantId: "tenant-id",
            status: RESOURCE_STATUS.ACTIVE,
            suspendedAt: null,
            createdAt: new Date("2025-01-01T00:00:00.000Z"),
            updatedAt: new Date("2025-01-01T00:00:00.000Z"),
        });
    });

    it("should return suspended user details successfully", async () => {
        const { useCase, userRepository } = makeSut();
        const suspendedAt = new Date("2025-02-01T00:00:00.000Z");
        const suspendedUser = User.restore({
            id: "user-id",
            firstName: "John",
            lastName: "Doe",
            email: Email.create("john.doe@example.com"),
            tenantId: "tenant-id",
            status: RESOURCE_STATUS.SUSPENDED,
            version: 0,
            suspendedAt,
            createdAt: new Date("2025-01-01T00:00:00.000Z"),
            updatedAt: suspendedAt,
        });
        userRepository.get.mockResolvedValue(suspendedUser);
        const result = await useCase.execute("user-id");
        expect(result.status).toBe(RESOURCE_STATUS.SUSPENDED);
        expect(result.suspendedAt).toEqual(suspendedAt);
    });

    it("should throw UserNotFoundError when the user does not exist", async () => {
        const { useCase, userRepository } = makeSut();
        userRepository.get.mockResolvedValue(null);
        await expect(useCase.execute("user-id")).rejects.toThrow(UserNotFoundError);
        expect(userRepository.get).toHaveBeenCalledTimes(1);
        expect(userRepository.get).toHaveBeenCalledWith("user-id");
    });

    it("should propagate user repository errors", async () => {
        const { useCase, userRepository } = makeSut();
        userRepository.get.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute("user-id")).rejects.toThrow("Database error");
        expect(userRepository.get).toHaveBeenCalledTimes(1);
        expect(userRepository.get).toHaveBeenCalledWith("user-id");
    });
});
