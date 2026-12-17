import { RESOURCE_STATUS } from "@/types/index";

import { OrganizationUser } from "../../../../domain/entities";
import { UserNotFoundError } from "../../../../domain/errors";
import { Email } from "../../../../domain/value-objects";
import { OrganizationUserRepositorySpy } from "../../../../test-doubles";
import { GetOrganizationUserByIdOhsUseCase } from "./index";

const makeUser = () =>
    OrganizationUser.create({
        id: "user-id",
        firstName: "John",
        lastName: "Doe",
        email: Email.create("john.doe@example.com"),
        tenantId: "tenant-id",
        isPlatformAdmin: false,
        suspendedAt: null,
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
        updatedAt: new Date("2025-01-01T00:00:00.000Z"),
    });

describe("GetOrganizationUserByIdOhsUseCase", () => {
    const makeSut = () => {
        const userRepository = new OrganizationUserRepositorySpy();
        userRepository.get.mockResolvedValue(makeUser());
        const useCase = new GetOrganizationUserByIdOhsUseCase(userRepository);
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
            isPlatformAdmin: false,
            suspendedAt: null,
            createdAt: new Date("2025-01-01T00:00:00.000Z"),
            updatedAt: new Date("2025-01-01T00:00:00.000Z"),
        });
    });

    it("should return platform administrator details successfully", async () => {
        const { useCase, userRepository } = makeSut();
        const adminUser = OrganizationUser.create({
            id: "user-id",
            firstName: "John",
            lastName: "Doe",
            email: Email.create("john.doe@example.com"),
            tenantId: "tenant-id",
            isPlatformAdmin: true,
            suspendedAt: null,
            createdAt: new Date("2025-01-01T00:00:00.000Z"),
            updatedAt: new Date("2025-01-01T00:00:00.000Z"),
        });
        userRepository.get.mockResolvedValue(adminUser);
        const result = await useCase.execute("user-id");
        expect(result.isPlatformAdmin).toBe(true);
    });

    it("should return suspended user details successfully", async () => {
        const { useCase, userRepository } = makeSut();
        const suspendedAt = new Date("2025-02-01T00:00:00.000Z");
        const suspendedUser = OrganizationUser.restore({
            id: "user-id",
            firstName: "John",
            lastName: "Doe",
            email: Email.create("john.doe@example.com"),
            tenantId: "tenant-id",
            status: RESOURCE_STATUS.SUSPENDED,
            isPlatformAdmin: false,
            version: 0,
            suspendedAt,
            createdAt: new Date("2025-01-01T00:00:00.000Z"),
            updatedAt: suspendedAt,
        });
        userRepository.get.mockResolvedValue(suspendedUser);
        const result = await useCase.execute("user-id");
        expect(result.status).toBe(RESOURCE_STATUS.SUSPENDED);
        expect(result.suspendedAt).toEqual(suspendedAt);
        expect(result.isPlatformAdmin).toBe(false);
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
