import {
    CreateMembershipOhsUseCaseSpy,
    FindActiveByUserAndCompanyOhsUseCaseSpy,
    GetMembershipOhsUseCaseSpy,
    RemoveMembershipOhsUseCaseSpy,
} from "../../test-doubles";
import { MembershipApiImpl } from "./impl";
import {
    FindActiveByUserAndCompanyResultDto,
    GetMembershipResultDto,
    MembershipResultDto,
    RemoveMembershipResultDto,
} from "./result.dto";

const input = { tenantId: "tenant-id", userId: "user-id", companyId: "company-id", roleId: "role-id" };
const membership = {
    id: "membership-id",
    tenantId: "tenant-id",
    userId: "user-id",
    companyId: "company-id",
    roleId: "role-id",
    status: "ACTIVE",
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
    expiresAt: null,
};
const removeInput = { userId: "user-id", companyId: "company-id" };

describe("MembershipApiImpl", () => {
    const makeSut = () => {
        const createMembershipOhsUseCase = new CreateMembershipOhsUseCaseSpy();
        const findActiveByUserAndCompanyOhsUseCase = new FindActiveByUserAndCompanyOhsUseCaseSpy();
        const getMembershipOhsUseCase = new GetMembershipOhsUseCaseSpy();
        const removeMembershipOhsUseCase = new RemoveMembershipOhsUseCaseSpy();
        const membershipApi = new MembershipApiImpl(
            createMembershipOhsUseCase,
            findActiveByUserAndCompanyOhsUseCase,
            getMembershipOhsUseCase,
            removeMembershipOhsUseCase,
        );
        return {
            membershipApi,
            createMembershipOhsUseCase,
            findActiveByUserAndCompanyOhsUseCase,
            getMembershipOhsUseCase,
            removeMembershipOhsUseCase,
        };
    };

    describe("create", () => {
        it("should create a membership successfully", async () => {
            const { membershipApi, createMembershipOhsUseCase } = makeSut();
            createMembershipOhsUseCase.execute.mockResolvedValue(undefined);
            await expect(membershipApi.create(input)).resolves.toBeUndefined();
            expect(createMembershipOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(createMembershipOhsUseCase.execute).toHaveBeenCalledWith(input);
        });

        it("should propagate membership creation errors", async () => {
            const { membershipApi, createMembershipOhsUseCase } = makeSut();
            createMembershipOhsUseCase.execute.mockRejectedValue(new Error("Failed to create membership"));
            await expect(membershipApi.create(input)).rejects.toThrow("Failed to create membership");
            expect(createMembershipOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(createMembershipOhsUseCase.execute).toHaveBeenCalledWith(input);
        });
    });

    describe("delete", () => {
        it("should delete a membership successfully", async () => {
            const { membershipApi, removeMembershipOhsUseCase } = makeSut();
            removeMembershipOhsUseCase.execute.mockResolvedValue(undefined);
            await expect(membershipApi.delete(removeInput)).resolves.toBeUndefined();
            expect(removeMembershipOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(removeMembershipOhsUseCase.execute).toHaveBeenCalledWith(removeInput);
        });

        it("should propagate membership deletion errors", async () => {
            const { membershipApi, removeMembershipOhsUseCase } = makeSut();
            removeMembershipOhsUseCase.execute.mockRejectedValue(new Error("Failed to delete membership"));
            await expect(membershipApi.delete(removeInput)).rejects.toThrow("Failed to delete membership");
            expect(removeMembershipOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(removeMembershipOhsUseCase.execute).toHaveBeenCalledWith(removeInput);
        });
    });

    describe("getById", () => {
        it("should return a membership successfully", async () => {
            const { membershipApi, getMembershipOhsUseCase } = makeSut();
            getMembershipOhsUseCase.execute.mockResolvedValue({ membership });
            const result = await membershipApi.getById("membership-id");
            expect(getMembershipOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(getMembershipOhsUseCase.execute).toHaveBeenCalledWith("membership-id");
            expect(result).toEqual(membership);
        });

        it("should propagate membership retrieval errors", async () => {
            const { membershipApi, getMembershipOhsUseCase } = makeSut();
            getMembershipOhsUseCase.execute.mockRejectedValue(new Error("Failed to get membership"));
            await expect(membershipApi.getById("membership-id")).rejects.toThrow("Failed to get membership");
            expect(getMembershipOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(getMembershipOhsUseCase.execute).toHaveBeenCalledWith("membership-id");
        });
    });

    describe("getActiveByUserAndCompany", () => {
        it("should return an active membership successfully", async () => {
            const { membershipApi, findActiveByUserAndCompanyOhsUseCase } = makeSut();
            const findInput = { userId: "user-id", companyId: "company-id" };
            findActiveByUserAndCompanyOhsUseCase.execute.mockResolvedValue({ membership });
            const result = await membershipApi.getActiveByUserAndCompany(findInput);
            expect(findActiveByUserAndCompanyOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(findActiveByUserAndCompanyOhsUseCase.execute).toHaveBeenCalledWith(findInput);
            expect(result).toEqual(membership);
        });

        it("should propagate active membership retrieval errors", async () => {
            const { membershipApi, findActiveByUserAndCompanyOhsUseCase } = makeSut();
            const findInput = { userId: "user-id", companyId: "company-id" };
            findActiveByUserAndCompanyOhsUseCase.execute.mockRejectedValue(
                new Error("Failed to find active membership"),
            );
            await expect(membershipApi.getActiveByUserAndCompany(findInput)).rejects.toThrow(
                "Failed to find active membership",
            );
            expect(findActiveByUserAndCompanyOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(findActiveByUserAndCompanyOhsUseCase.execute).toHaveBeenCalledWith(findInput);
        });
    });

    describe("MembershipResultDto", () => {
        it("should create a DTO with the expected properties", () => {
            const dto = new MembershipResultDto();
            dto.tenantId = "tenant-id";
            dto.userId = "user-id";
            dto.companyId = "company-id";
            dto.roleId = "role-id";
            expect(dto).toEqual(input);
        });
    });

    describe("RemoveMembershipResultDto", () => {
        it("should create a DTO with the expected properties", () => {
            const dto = new RemoveMembershipResultDto();
            dto.userId = "user-id";
            dto.companyId = "company-id";
            expect(dto).toEqual(removeInput);
        });
    });

    describe("FindActiveByUserAndCompanyResultDto", () => {
        it("should create a DTO with the expected properties", () => {
            const dto = new FindActiveByUserAndCompanyResultDto();
            dto.userId = "user-id";
            dto.companyId = "company-id";
            expect(dto).toEqual({ userId: "user-id", companyId: "company-id" });
        });
    });

    describe("GetMembershipResultDto", () => {
        it("should create a DTO with the expected properties", () => {
            const dto = new GetMembershipResultDto();
            Object.assign(dto, membership);
            expect(dto).toEqual(membership);
        });
    });
});
