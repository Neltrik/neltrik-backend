import { AUDIT_ACTION, AUDIT_RESOURCE, AUDIT_STATUS } from "@/core/audit/api";
import { RESOURCE_STATUS } from "@/types/index";

import { OrganizationUser } from "../../../../domain/entities";
import { CannotSuspendSelfError, UserAlreadySuspendedError, UserNotFoundError } from "../../../../domain/errors";
import { Email } from "../../../../domain/value-objects/email";
import { AuditApiSpy, OrganizationUserRepositorySpy } from "../../../../test-doubles";
import { SuspendOrganizationUserUseCase } from "./index";

const makeUser = (id: string) =>
    OrganizationUser.create({
        id,
        firstName: "Omar",
        lastName: "Vargas",
        email: Email.create("omar@gmail.com"),
        tenantId: "tenant-id",
        createdAt: new Date("2025-01-01T00:00:00.000Z"),
        updatedAt: new Date("2025-01-01T00:00:00.000Z"),
        suspendedAt: null,
        isPlatformAdmin: false,
    });

describe("SuspendOrganizationUserUseCase", () => {
    const makeSut = () => {
        const userRepository = new OrganizationUserRepositorySpy();
        const auditApiSpy = new AuditApiSpy();
        userRepository.get
            .mockResolvedValueOnce(makeUser("actor-user-id"))
            .mockResolvedValueOnce(makeUser("target-user-id"));
        userRepository.update.mockResolvedValue(undefined);
        const useCase = new SuspendOrganizationUserUseCase(auditApiSpy, userRepository);
        return { useCase, userRepository, auditApiSpy };
    };

    it("should suspend a user successfully", async () => {
        const { useCase, userRepository, auditApiSpy } = makeSut();
        await useCase.execute({ actorUserId: "actor-user-id", targetUserId: "target-user-id" });
        expect(userRepository.get).toHaveBeenCalledTimes(2);
        expect(userRepository.get).toHaveBeenNthCalledWith(1, "actor-user-id");
        expect(userRepository.get).toHaveBeenNthCalledWith(2, "target-user-id");
        expect(userRepository.update).toHaveBeenCalledTimes(1);
        const updatedUser = userRepository.update.mock.calls[0]![0];
        expect(updatedUser.id).toBe("target-user-id");
        expect(updatedUser.status).toBe(RESOURCE_STATUS.SUSPENDED);
        expect(updatedUser.suspendedAt).toBeInstanceOf(Date);
        expect(auditApiSpy.record).toHaveBeenCalledWith({
            action: AUDIT_ACTION.USER_SUSPENDED,
            resource: AUDIT_RESOURCE.USER,
            resourceId: "target-user-id",
            userId: "actor-user-id",
            userEmail: "omar@gmail.com",
            tenantId: "tenant-id",
            status: AUDIT_STATUS.SUCCESS,
            metadata: { targetUserId: "target-user-id" },
        });
    });

    it("should throw CannotSuspendSelfError when actor tries to suspend themselves", async () => {
        const { useCase, userRepository, auditApiSpy } = makeSut();
        await expect(
            useCase.execute({
                actorUserId: "actor-user-id",
                targetUserId: "actor-user-id",
            }),
        ).rejects.toThrow(CannotSuspendSelfError);
        expect(userRepository.get).not.toHaveBeenCalled();
        expect(userRepository.update).not.toHaveBeenCalled();
        expect(auditApiSpy.record).toHaveBeenCalledWith({
            action: AUDIT_ACTION.USER_SUSPENDED,
            resource: AUDIT_RESOURCE.USER,
            resourceId: "actor-user-id",
            userId: "actor-user-id",
            userEmail: null,
            tenantId: null,
            status: AUDIT_STATUS.FAILED,
            metadata: { reason: "cannot_suspend_self" },
        });
    });

    it("should throw UserNotFoundError when actor user does not exist", async () => {
        const { useCase, userRepository, auditApiSpy } = makeSut();
        userRepository.get.mockReset();
        userRepository.get.mockResolvedValueOnce(null);
        await expect(useCase.execute({ actorUserId: "actor-user-id", targetUserId: "target-user-id" })).rejects.toThrow(
            UserNotFoundError,
        );
        expect(userRepository.get).toHaveBeenCalledTimes(1);
        expect(userRepository.get).toHaveBeenCalledWith("actor-user-id");
        expect(userRepository.update).not.toHaveBeenCalled();
        expect(auditApiSpy.record).toHaveBeenCalledWith({
            action: AUDIT_ACTION.USER_SUSPENDED,
            resource: AUDIT_RESOURCE.USER,
            resourceId: "target-user-id",
            userId: "actor-user-id",
            userEmail: null,
            tenantId: null,
            status: AUDIT_STATUS.FAILED,
            metadata: { targetUserId: "target-user-id", reason: "actor_not_found" },
        });
    });

    it("should throw UserNotFoundError when target user does not exist", async () => {
        const { useCase, userRepository, auditApiSpy } = makeSut();
        userRepository.get.mockReset();
        userRepository.get.mockResolvedValueOnce(makeUser("actor-user-id")).mockResolvedValueOnce(null);
        await expect(useCase.execute({ actorUserId: "actor-user-id", targetUserId: "target-user-id" })).rejects.toThrow(
            UserNotFoundError,
        );
        expect(userRepository.get).toHaveBeenCalledTimes(2);
        expect(userRepository.get).toHaveBeenNthCalledWith(1, "actor-user-id");
        expect(userRepository.get).toHaveBeenNthCalledWith(2, "target-user-id");
        expect(userRepository.update).not.toHaveBeenCalled();
        expect(auditApiSpy.record).toHaveBeenCalledWith({
            action: AUDIT_ACTION.USER_SUSPENDED,
            resource: AUDIT_RESOURCE.USER,
            resourceId: "target-user-id",
            userId: "actor-user-id",
            userEmail: "omar@gmail.com",
            tenantId: "tenant-id",
            status: AUDIT_STATUS.FAILED,
            metadata: { targetUserId: "target-user-id", reason: "target_not_found" },
        });
    });

    it("should propagate domain errors", async () => {
        const { useCase, userRepository, auditApiSpy } = makeSut();
        const targetUser = makeUser("target-user-id");
        targetUser.suspend();
        userRepository.get.mockReset();
        userRepository.get.mockResolvedValueOnce(makeUser("actor-user-id")).mockResolvedValueOnce(targetUser);
        await expect(useCase.execute({ actorUserId: "actor-user-id", targetUserId: "target-user-id" })).rejects.toThrow(
            UserAlreadySuspendedError,
        );
        expect(userRepository.update).not.toHaveBeenCalled();
        expect(auditApiSpy.record).not.toHaveBeenCalled();
    });

    it("should propagate repository errors when getting actor", async () => {
        const { useCase, userRepository, auditApiSpy } = makeSut();
        userRepository.get.mockReset();
        userRepository.get.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute({ actorUserId: "actor-user-id", targetUserId: "target-user-id" })).rejects.toThrow(
            "Database error",
        );
        expect(userRepository.update).not.toHaveBeenCalled();
        expect(auditApiSpy.record).not.toHaveBeenCalled();
    });

    it("should propagate repository errors when updating user", async () => {
        const { useCase, userRepository, auditApiSpy } = makeSut();
        userRepository.update.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute({ actorUserId: "actor-user-id", targetUserId: "target-user-id" })).rejects.toThrow(
            "Database error",
        );
        expect(userRepository.update).toHaveBeenCalledTimes(1);
        expect(auditApiSpy.record).not.toHaveBeenCalled();
    });
});
