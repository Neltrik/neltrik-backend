import { RESOURCE_STATUS } from "@/types/index";

import {
    DeleteOrganizationUserOhsUseCaseSpy,
    GetOrganizationUserByIdOhsUseCaseSpy,
    ListOrganizationUserOhsUseCaseSpy,
    RegisterOrganizationUserOhsUseCaseSpy,
} from "../../test-doubles";
import { UserApiImpl } from "./impl";
import {
    type DeleteUserResultDto,
    DeleteUserResultDto as DeleteUserResultDtoClass,
    GetUserRequestDto,
    type RegisterUserRequestDto,
    RegisterUserRequestDto as RegisterUserRequestDtoClass,
    RegisterUserResultDto,
} from "./result.dto";

describe("UserApiImpl", () => {
    const makeSut = () => {
        const deleteUserOhsUseCase = new DeleteOrganizationUserOhsUseCaseSpy();
        const getUserByIdOhsUseCase = new GetOrganizationUserByIdOhsUseCaseSpy();
        const listUsersOhsUseCase = new ListOrganizationUserOhsUseCaseSpy();
        const registerUserOhsUseCase = new RegisterOrganizationUserOhsUseCaseSpy();
        const userApi = new UserApiImpl(
            deleteUserOhsUseCase,
            getUserByIdOhsUseCase,
            listUsersOhsUseCase,
            registerUserOhsUseCase,
        );
        return { userApi, deleteUserOhsUseCase, getUserByIdOhsUseCase, listUsersOhsUseCase, registerUserOhsUseCase };
    };

    describe("create", () => {
        it("should register a user successfully", async () => {
            const { userApi, registerUserOhsUseCase } = makeSut();
            const input: RegisterUserRequestDto = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                tenantId: "tenant-id",
            };
            registerUserOhsUseCase.execute.mockResolvedValue({ id: "user-id" });
            await expect(userApi.create(input)).resolves.toEqual({ id: "user-id" });
            expect(registerUserOhsUseCase.execute).toHaveBeenCalledWith(input);
        });

        it("should propagate registration errors", async () => {
            const { userApi, registerUserOhsUseCase } = makeSut();
            registerUserOhsUseCase.execute.mockRejectedValue(new Error("Email already exists"));
            await expect(userApi.create({} as RegisterUserRequestDto)).rejects.toThrow("Email already exists");
        });
    });

    describe("validateUserById", () => {
        it("should validate that the user exists", async () => {
            const { userApi, getUserByIdOhsUseCase } = makeSut();
            await expect(userApi.validateUserById("user-id")).resolves.toBeUndefined();
            expect(getUserByIdOhsUseCase.execute).toHaveBeenCalledWith("user-id");
        });

        it("should propagate validation errors", async () => {
            const { userApi, getUserByIdOhsUseCase } = makeSut();
            getUserByIdOhsUseCase.execute.mockRejectedValue(new Error("User not found"));
            await expect(userApi.validateUserById("user-id")).rejects.toThrow("User not found");
        });
    });

    describe("delete", () => {
        it("should delete a user successfully", async () => {
            const { userApi, deleteUserOhsUseCase } = makeSut();
            const output: DeleteUserResultDto = { id: "user-id" };
            deleteUserOhsUseCase.execute.mockResolvedValue(output);
            await expect(userApi.delete("user-id")).resolves.toEqual(output);
            expect(deleteUserOhsUseCase.execute).toHaveBeenCalledWith("user-id");
        });

        it("should propagate deletion errors", async () => {
            const { userApi, deleteUserOhsUseCase } = makeSut();
            deleteUserOhsUseCase.execute.mockRejectedValue(new Error("User not found"));
            await expect(userApi.delete("user-id")).rejects.toThrow("User not found");
        });
    });

    describe("getUserById", () => {
        it("should get a user and map the email value", async () => {
            const { userApi, getUserByIdOhsUseCase } = makeSut();
            const createdAt = new Date("2026-01-01T00:00:00.000Z");
            const updatedAt = new Date("2026-01-02T00:00:00.000Z");
            getUserByIdOhsUseCase.execute.mockResolvedValue({
                id: "user-id",
                firstName: "John",
                lastName: "Doe",
                email: { value: "john.doe@example.com" },
                tenantId: "tenant-id",
                status: RESOURCE_STATUS.ACTIVE,
                isPlatformAdmin: false,
                suspendedAt: null,
                createdAt,
                updatedAt,
            });
            await expect(userApi.getUserById("user-id")).resolves.toEqual({
                id: "user-id",
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                tenantId: "tenant-id",
                status: RESOURCE_STATUS.ACTIVE,
                isPlatformAdmin: false,
                suspendedAt: null,
                createdAt,
                updatedAt,
            });
            expect(getUserByIdOhsUseCase.execute).toHaveBeenCalledWith("user-id");
        });

        it("should propagate retrieval errors", async () => {
            const { userApi, getUserByIdOhsUseCase } = makeSut();
            getUserByIdOhsUseCase.execute.mockRejectedValue(new Error("User not found"));
            await expect(userApi.getUserById("user-id")).rejects.toThrow("User not found");
        });
    });

    describe("list", () => {
        it("should list users successfully", async () => {
            const { userApi, listUsersOhsUseCase } = makeSut();
            const users = [
                {
                    id: "user-id",
                    firstName: "John",
                    lastName: "Doe",
                    email: "john.doe@example.com",
                    tenantId: "tenant-id",
                    status: RESOURCE_STATUS.ACTIVE,
                    isPlatformAdmin: false,
                    suspendedAt: null,
                    createdAt: new Date("2026-01-01T00:00:00.000Z"),
                    updatedAt: new Date("2026-01-02T00:00:00.000Z"),
                },
            ];
            listUsersOhsUseCase.execute.mockResolvedValue(users);
            await expect(userApi.list()).resolves.toEqual(users);
            expect(listUsersOhsUseCase.execute).toHaveBeenCalledTimes(1);
        });

        it("should return an empty array when there are no users", async () => {
            const { userApi, listUsersOhsUseCase } = makeSut();
            listUsersOhsUseCase.execute.mockResolvedValue([]);
            await expect(userApi.list()).resolves.toEqual([]);
        });

        it("should propagate listing errors", async () => {
            const { userApi, listUsersOhsUseCase } = makeSut();
            listUsersOhsUseCase.execute.mockRejectedValue(new Error("User listing failed"));
            await expect(userApi.list()).rejects.toThrow("User listing failed");
        });
    });
});

describe("RegisterUserRequestDto", () => {
    it("should create a register user request DTO with all properties", () => {
        const input = { firstName: "John", lastName: "Doe", email: "john.doe@example.com", tenantId: "tenant-id" };
        const dto = Object.assign(new RegisterUserRequestDtoClass(), input);
        expect(dto).toEqual(input);
    });
});

describe("RegisterUserResultDto", () => {
    it("should create a register user result DTO with the user id", () => {
        const dto = Object.assign(new RegisterUserResultDto(), { id: "user-id" });
        expect(dto.id).toBe("user-id");
    });
});

describe("DeleteUserResultDto", () => {
    it("should create a delete user result DTO with the user id", () => {
        const dto = Object.assign(new DeleteUserResultDtoClass(), { id: "user-id" });
        expect(dto.id).toBe("user-id");
    });
});

describe("GetUserRequestDto", () => {
    it("should create a get user request DTO with all properties", () => {
        const createdAt = new Date("2026-01-01T00:00:00.000Z");
        const updatedAt = new Date("2026-01-02T00:00:00.000Z");
        const suspendedAt = new Date("2026-01-03T00:00:00.000Z");
        const input = {
            id: "user-id",
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
            tenantId: "tenant-id",
            status: RESOURCE_STATUS.ACTIVE,
            isPlatformAdmin: false,
            createdAt,
            updatedAt,
            suspendedAt,
        };
        const dto = Object.assign(new GetUserRequestDto(), input);
        expect(dto).toEqual(input);
    });

    it("should allow suspendedAt to be null", () => {
        const input = {
            id: "user-id",
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@example.com",
            tenantId: "tenant-id",
            status: RESOURCE_STATUS.ACTIVE,
            isPlatformAdmin: false,
            createdAt: new Date("2026-01-01T00:00:00.000Z"),
            updatedAt: new Date("2026-01-02T00:00:00.000Z"),
            suspendedAt: null,
        };
        const dto = Object.assign(new GetUserRequestDto(), input);
        expect(dto).toEqual(input);
        expect(dto.suspendedAt).toBeNull();
    });
});
