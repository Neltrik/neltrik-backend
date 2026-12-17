import { RESOURCE_STATUS } from "@/types/index";

import { OrganizationUser } from "../../../../domain/entities";
import { Email } from "../../../../domain/value-objects";
import { OrganizationUserRepositorySpy } from "../../../../test-doubles";
import { ListOrganizationUsersUseCase } from "./index";

const makeUser = () =>
    OrganizationUser.create({
        id: "user-id",
        firstName: "John",
        lastName: "Doe",
        email: Email.create("john@company.com"),
        tenantId: "tenant-id",
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
        updatedAt: new Date("2025-01-01T00:00:00.000Z"),
        suspendedAt: null,
        isPlatformAdmin: false,
    });

describe("ListOrganizationUsersUseCase", () => {
    const makeSut = () => {
        const userRepository = new OrganizationUserRepositorySpy();
        userRepository.list.mockResolvedValue([makeUser()]);
        const useCase = new ListOrganizationUsersUseCase(userRepository);
        return { useCase, userRepository };
    };

    it("should return users successfully", async () => {
        const { useCase, userRepository } = makeSut();
        const result = await useCase.execute();
        expect(userRepository.list).toHaveBeenCalled();
        expect(result).toHaveLength(1);
        expect(result[0]).toEqual({
            id: "user-id",
            firstName: "John",
            lastName: "Doe",
            email: Email.create("john@company.com"),
            tenantId: "tenant-id",
            status: RESOURCE_STATUS.ACTIVE,
            isPlatformAdmin: false,
            suspendedAt: null,
            createdAt: new Date("2025-01-01T00:00:00.000Z"),
            updatedAt: new Date("2025-01-01T00:00:00.000Z"),
        });
    });

    it("should return multiple users successfully", async () => {
        const { useCase, userRepository } = makeSut();
        const secondUser = OrganizationUser.create({
            id: "user-id-2",
            firstName: "Jane",
            lastName: "Doe",
            email: Email.create("jane@company.com"),
            tenantId: "tenant-id",
            createdAt: new Date("2025-01-02T00:00:00.000Z"),
            updatedAt: new Date("2025-01-02T00:00:00.000Z"),
            suspendedAt: null,
            isPlatformAdmin: false,
        });
        userRepository.list.mockResolvedValue([makeUser(), secondUser]);
        const result = await useCase.execute();
        expect(result).toHaveLength(2);
        expect(result[0]?.id).toBe("user-id");
        expect(result[1]?.id).toBe("user-id-2");
    });

    it("should return an empty list", async () => {
        const { useCase, userRepository } = makeSut();
        userRepository.list.mockResolvedValue([]);
        const result = await useCase.execute();
        expect(userRepository.list).toHaveBeenCalled();
        expect(result).toEqual([]);
    });

    it("should return suspended users successfully", async () => {
        const { useCase, userRepository } = makeSut();
        const suspendedAt = new Date("2025-02-01T00:00:00.000Z");
        const suspendedUser = OrganizationUser.restore({
            id: "user-id",
            firstName: "John",
            lastName: "Doe",
            email: Email.create("john@company.com"),
            tenantId: "tenant-id",
            status: RESOURCE_STATUS.SUSPENDED,
            version: 0,
            createdAt: new Date("2025-01-01T00:00:00.000Z"),
            updatedAt: suspendedAt,
            suspendedAt,
            isPlatformAdmin: false,
        });
        userRepository.list.mockResolvedValue([suspendedUser]);
        const result = await useCase.execute();
        expect(result[0]?.status).toBe(RESOURCE_STATUS.SUSPENDED);
        expect(result[0]?.suspendedAt).toEqual(suspendedAt);
    });

    it("should propagate repository errors", async () => {
        const { useCase, userRepository } = makeSut();
        userRepository.list.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute()).rejects.toThrow("Database error");
    });
});
