import type { IdGenerator } from "@/shared/id-generator";
import { RESOURCE_STATUS } from "@/types/index";

import { EmailAlreadyExistsError } from "../../../../domain/errors";
import { Email } from "../../../../domain/value-objects";
import { OrganizationUserRepositorySpy } from "../../../../test-doubles";
import { RegisterOrganizationUserOhsUseCase } from "./index";
import type { RegisterOrganizationUserOhsInput } from "./input";

const makeInput = (): RegisterOrganizationUserOhsInput => ({
    firstName: "John",
    lastName: "Doe",
    email: "john@company.com",
    tenantId: "tenant-id",
});

describe("RegisterOrganizationUserOhsUseCase", () => {
    const makeSut = () => {
        const userRepository = new OrganizationUserRepositorySpy();
        userRepository.create.mockResolvedValue(undefined);
        userRepository.existsByEmail.mockResolvedValue(false);
        const generateMock = jest.fn().mockReturnValue("user-id");
        const idGenerator = { generate: generateMock } satisfies IdGenerator;
        const useCase = new RegisterOrganizationUserOhsUseCase(idGenerator, userRepository);
        return { useCase, userRepository, generateMock };
    };

    describe("execute", () => {
        it("should register a user successfully", async () => {
            const { useCase, userRepository, generateMock } = makeSut();
            const input = makeInput();
            const result = await useCase.execute(input);
            expect(result).toEqual({ id: "user-id" });
            expect(generateMock).toHaveBeenCalledTimes(1);
            expect(userRepository.existsByEmail).toHaveBeenCalledTimes(1);
            expect(userRepository.existsByEmail).toHaveBeenCalledWith(Email.create(input.email));
            expect(userRepository.create).toHaveBeenCalledTimes(1);
            const createdUser = userRepository.create.mock.calls[0]![0];
            expect(createdUser.id).toBe("user-id");
            expect(createdUser.firstName).toBe(input.firstName);
            expect(createdUser.lastName).toBe(input.lastName);
            expect(createdUser.email.value).toBe(input.email);
            expect(createdUser.tenantId).toBe(input.tenantId);
            expect(createdUser.status).toBe(RESOURCE_STATUS.ACTIVE);
            expect(createdUser.version).toBe(0);
            expect(createdUser.suspendedAt).toBeNull();
            expect(createdUser.createdAt).toBeInstanceOf(Date);
            expect(createdUser.updatedAt).toEqual(createdUser.createdAt);
        });

        it("should throw EmailAlreadyExistsError when email already exists", async () => {
            const { useCase, userRepository, generateMock } = makeSut();
            userRepository.existsByEmail.mockResolvedValue(true);
            await expect(useCase.execute(makeInput())).rejects.toThrow(EmailAlreadyExistsError);
            expect(userRepository.existsByEmail).toHaveBeenCalledTimes(1);
            expect(userRepository.create).not.toHaveBeenCalled();
            expect(generateMock).not.toHaveBeenCalled();
        });

        it("should propagate repository errors when checking email existence", async () => {
            const { useCase, userRepository, generateMock } = makeSut();
            userRepository.existsByEmail.mockRejectedValue(new Error("Database error"));
            await expect(useCase.execute(makeInput())).rejects.toThrow("Database error");
            expect(userRepository.existsByEmail).toHaveBeenCalledTimes(1);
            expect(userRepository.create).not.toHaveBeenCalled();
            expect(generateMock).not.toHaveBeenCalled();
        });

        it("should propagate repository errors when creating user", async () => {
            const { useCase, userRepository, generateMock } = makeSut();
            userRepository.create.mockRejectedValue(new Error("Database error"));
            await expect(useCase.execute(makeInput())).rejects.toThrow("Database error");
            expect(userRepository.existsByEmail).toHaveBeenCalledTimes(1);
            expect(generateMock).toHaveBeenCalledTimes(1);
            expect(userRepository.create).toHaveBeenCalledTimes(1);
        });
    });
});
