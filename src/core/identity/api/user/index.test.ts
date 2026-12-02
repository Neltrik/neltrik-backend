import { RESOURCE_STATUS } from "@/types/index";

import { DeleteUserOhsUseCaseSpy, GetUserByIdOhsUseCaseSpy, RegisterUserOhsUseCaseSpy } from "../../test-doubles";
import { UserApiImpl } from "./index";
import { DeleteUserResultDto, GetUserRequestDto, RegisterUserRequestDto, RegisterUserResultDto } from "./result.dto";

describe("UserApiImpl", () => {
    const makeSut = () => {
        const deleteUserOhsUseCase = new DeleteUserOhsUseCaseSpy();
        const getUserByIdOhsUseCase = new GetUserByIdOhsUseCaseSpy();
        const registerUserOhsUseCase = new RegisterUserOhsUseCaseSpy();
        const userApi = new UserApiImpl(deleteUserOhsUseCase, getUserByIdOhsUseCase, registerUserOhsUseCase);
        return { userApi, deleteUserOhsUseCase, getUserByIdOhsUseCase, registerUserOhsUseCase };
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
            const result = await userApi.create(input);
            expect(registerUserOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(registerUserOhsUseCase.execute).toHaveBeenCalledWith(input);
            expect(result).toEqual({ id: "user-id" });
        });

        it("should propagate user registration errors", async () => {
            const { userApi, registerUserOhsUseCase } = makeSut();
            const input: RegisterUserRequestDto = {
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                tenantId: "tenant-id",
            };
            registerUserOhsUseCase.execute.mockRejectedValue(new Error("Email already exists"));
            await expect(userApi.create(input)).rejects.toThrow("Email already exists");
            expect(registerUserOhsUseCase.execute).toHaveBeenCalledWith(input);
        });
    });

    describe("validateUserById", () => {
        it("should validate that the user exists", async () => {
            const { userApi, getUserByIdOhsUseCase } = makeSut();
            await expect(userApi.validateUserById("user-id")).resolves.toBeUndefined();
            expect(getUserByIdOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(getUserByIdOhsUseCase.execute).toHaveBeenCalledWith("user-id");
        });

        it("should propagate user validation errors", async () => {
            const { userApi, getUserByIdOhsUseCase } = makeSut();
            getUserByIdOhsUseCase.execute.mockRejectedValue(new Error("User not found"));
            await expect(userApi.validateUserById("user-id")).rejects.toThrow("User not found");
            expect(getUserByIdOhsUseCase.execute).toHaveBeenCalledWith("user-id");
        });
    });

    describe("delete", () => {
        it("should delete a user successfully", async () => {
            const { userApi, deleteUserOhsUseCase } = makeSut();
            const output: DeleteUserResultDto = { id: "user-id" };
            deleteUserOhsUseCase.execute.mockResolvedValue(output);
            const result = await userApi.delete("user-id");
            expect(deleteUserOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(deleteUserOhsUseCase.execute).toHaveBeenCalledWith("user-id");
            expect(result).toEqual(output);
        });

        it("should propagate user deletion errors", async () => {
            const { userApi, deleteUserOhsUseCase } = makeSut();
            deleteUserOhsUseCase.execute.mockRejectedValue(new Error("User not found"));
            await expect(userApi.delete("user-id")).rejects.toThrow("User not found");
            expect(deleteUserOhsUseCase.execute).toHaveBeenCalledWith("user-id");
        });
    });

    describe("getUserById", () => {
        it("should get a user successfully and map the email value", async () => {
            const { userApi, getUserByIdOhsUseCase } = makeSut();
            const createdAt = new Date("2026-01-01T00:00:00.000Z");
            const updatedAt = new Date("2026-01-02T00:00:00.000Z");
            const user = {
                id: "user-id",
                firstName: "John",
                lastName: "Doe",
                email: { value: "john.doe@example.com" },
                tenantId: "tenant-id",
                status: RESOURCE_STATUS.ACTIVE,
                suspendedAt: null,
                createdAt,
                updatedAt,
            };
            getUserByIdOhsUseCase.execute.mockResolvedValue(user);
            const result = await userApi.getUserById("user-id");
            expect(getUserByIdOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(getUserByIdOhsUseCase.execute).toHaveBeenCalledWith("user-id");
            expect(result).toEqual({
                id: "user-id",
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                tenantId: "tenant-id",
                status: RESOURCE_STATUS.ACTIVE,
                suspendedAt: null,
                createdAt,
                updatedAt,
            });
        });

        it("should propagate user retrieval errors", async () => {
            const { userApi, getUserByIdOhsUseCase } = makeSut();
            getUserByIdOhsUseCase.execute.mockRejectedValue(new Error("User not found"));
            await expect(userApi.getUserById("user-id")).rejects.toThrow("User not found");
            expect(getUserByIdOhsUseCase.execute).toHaveBeenCalledWith("user-id");
        });
    });

    describe("DTO", () => {
        it("should create a register user request dto", () => {
            const dto = new RegisterUserRequestDto();
            dto.firstName = "John";
            dto.lastName = "Doe";
            dto.email = "john.doe@example.com";
            dto.tenantId = "tenant-id";
            expect(dto).toEqual({
                firstName: "John",
                lastName: "Doe",
                email: "john.doe@example.com",
                tenantId: "tenant-id",
            });
        });

        it("should create a register user result dto", () => {
            const dto = new RegisterUserResultDto();
            dto.id = "user-id";
            expect(dto).toEqual({ id: "user-id" });
        });

        it("should create a delete user result dto", () => {
            const dto = new DeleteUserResultDto();
            dto.id = "user-id";
            expect(dto).toEqual({ id: "user-id" });
        });

        it("should create a get user request dto", () => {
            const createdAt = new Date("2026-01-01T00:00:00.000Z");
            const updatedAt = new Date("2026-01-02T00:00:00.000Z");
            const suspendedAt = new Date("2026-01-03T00:00:00.000Z");
            const dto = new GetUserRequestDto();
            dto.id = "user-id";
            dto.firstName = "John";
            dto.lastName = "Doe";
            dto.email = "john.doe@example.com";
            dto.tenantId = "tenant-id";
            dto.status = RESOURCE_STATUS.ACTIVE;
            dto.isPlatformAdmin = false;
            dto.createdAt = createdAt;
            dto.updatedAt = updatedAt;
            dto.suspendedAt = suspendedAt;
            expect(dto).toEqual({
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
            });
        });

        it("should create a get user request dto with null suspendedAt", () => {
            const dto = new GetUserRequestDto();
            dto.id = "user-id";
            dto.firstName = "John";
            dto.lastName = "Doe";
            dto.email = "john.doe@example.com";
            dto.tenantId = "tenant-id";
            dto.status = RESOURCE_STATUS.ACTIVE;
            dto.isPlatformAdmin = true;
            dto.createdAt = new Date("2026-01-01T00:00:00.000Z");
            dto.updatedAt = new Date("2026-01-02T00:00:00.000Z");
            dto.suspendedAt = null;
            expect(dto.suspendedAt).toBeNull();
            expect(dto.isPlatformAdmin).toBe(true);
        });
    });
});
