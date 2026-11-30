import { Permission } from "../../../../domain/entities";
import { MembershipApiSpy, RoleRepositorySpy } from "../../../../test-doubles";
import { MembershipHasPermissionUseCase } from "./index";

describe("MembershipHasPermissionUseCase", () => {
    const makeSut = () => {
        const membershipApi = new MembershipApiSpy();
        const roleRepository = new RoleRepositorySpy();
        const permission = Permission.create({
            id: "permission-id",
            code: "USER_CREATE",
            description: "Allows creating users.",
            scope: "PLATFORM",
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        membershipApi.getActiveByUserAndCompany.mockResolvedValue({
            roleId: "role-id",
            companyId: "",
            createdAt: new Date(),
            expiresAt: new Date(),
            id: "",
            status: "",
            tenantId: "",
            updatedAt: new Date(),
            userId: "",
        });
        roleRepository.getPermissionsByRole.mockResolvedValue([permission]);
        const useCase = new MembershipHasPermissionUseCase(membershipApi, roleRepository);
        return { useCase, membershipApi, roleRepository, permission };
    };

    it("should return true when user has the permission", async () => {
        const { useCase, membershipApi, roleRepository } = makeSut();
        const result = await useCase.execute({ companyId: "company-id", userId: "user-id", code: "USER_CREATE" });
        expect(membershipApi.getActiveByUserAndCompany).toHaveBeenCalledTimes(1);
        expect(membershipApi.getActiveByUserAndCompany).toHaveBeenCalledWith({
            companyId: "company-id",
            userId: "user-id",
        });
        expect(roleRepository.getPermissionsByRole).toHaveBeenCalledTimes(1);
        expect(roleRepository.getPermissionsByRole).toHaveBeenCalledWith("role-id");
        expect(result).toBe(true);
    });

    it("should return false when user does not have the permission", async () => {
        const { useCase, membershipApi, roleRepository } = makeSut();
        const result = await useCase.execute({ companyId: "company-id", userId: "user-id", code: "USER_DELETE" });
        expect(membershipApi.getActiveByUserAndCompany).toHaveBeenCalledTimes(1);
        expect(roleRepository.getPermissionsByRole).toHaveBeenCalledWith("role-id");
        expect(result).toBe(false);
    });

    it("should return false when user has no permissions", async () => {
        const { useCase, roleRepository } = makeSut();
        roleRepository.getPermissionsByRole.mockResolvedValue([]);
        const result = await useCase.execute({ companyId: "company-id", userId: "user-id", code: "USER_CREATE" });
        expect(roleRepository.getPermissionsByRole).toHaveBeenCalledWith("role-id");
        expect(result).toBe(false);
    });

    it("should propagate membershipApi getActiveByUserAndCompany errors", async () => {
        const { useCase, membershipApi } = makeSut();
        membershipApi.getActiveByUserAndCompany.mockRejectedValue(new Error("Membership not found"));
        await expect(
            useCase.execute({ companyId: "company-id", userId: "user-id", code: "USER_CREATE" }),
        ).rejects.toThrow("Membership not found");
        expect(membershipApi.getActiveByUserAndCompany).toHaveBeenCalledTimes(1);
    });

    it("should propagate roleRepository getPermissionsByRole errors", async () => {
        const { useCase, roleRepository } = makeSut();
        roleRepository.getPermissionsByRole.mockRejectedValue(new Error("Database error"));
        await expect(
            useCase.execute({ companyId: "company-id", userId: "user-id", code: "USER_CREATE" }),
        ).rejects.toThrow("Database error");
    });
});
