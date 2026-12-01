import { type Membership } from "../../../../domain/entities";
import { MembershipNotFoundError } from "../../../../domain/errors";
import { MembershipRepositorySpy } from "../../../../test-doubles";
import { RemoveMembershipOhsUseCase } from "./index";
import type { RemoveMembershipOhsUseCaseInput } from "./input";

describe("RemoveMembershipOhsUseCase", () => {
    const makeSut = () => {
        const membershipRepository = new MembershipRepositorySpy();
        const removeMembershipOhsUseCase = new RemoveMembershipOhsUseCase(membershipRepository);
        return { removeMembershipOhsUseCase, membershipRepository };
    };
    const makeInput = (): RemoveMembershipOhsUseCaseInput => ({ userId: "user-id", companyId: "company-id" });
    const mockMembership = (): Membership =>
        ({
            id: "membership-id",
            tenantId: "tenant-id",
            userId: "user-id",
            companyId: "company-id",
            roleId: "role-id",
        }) as Membership;

    describe("execute", () => {
        it("should remove a membership successfully", async () => {
            const { removeMembershipOhsUseCase, membershipRepository } = makeSut();
            const input = makeInput();
            const membership = mockMembership();
            membershipRepository.findByUserAndCompany.mockResolvedValue(membership);
            membershipRepository.delete.mockResolvedValue(undefined);
            await expect(removeMembershipOhsUseCase.execute(input)).resolves.toBeUndefined();
            expect(membershipRepository.findByUserAndCompany).toHaveBeenCalledTimes(1);
            expect(membershipRepository.findByUserAndCompany).toHaveBeenCalledWith(input.userId, input.companyId);
            expect(membershipRepository.delete).toHaveBeenCalledTimes(1);
            expect(membershipRepository.delete).toHaveBeenCalledWith(input.userId, input.companyId);
        });

        it("should throw MembershipNotFoundError when the membership does not exist", async () => {
            const { removeMembershipOhsUseCase, membershipRepository } = makeSut();
            membershipRepository.findByUserAndCompany.mockResolvedValue(null);
            await expect(removeMembershipOhsUseCase.execute(makeInput())).rejects.toThrow(MembershipNotFoundError);
            expect(membershipRepository.findByUserAndCompany).toHaveBeenCalledTimes(1);
            expect(membershipRepository.delete).not.toHaveBeenCalled();
        });

        it("should propagate errors when finding the membership fails", async () => {
            const { removeMembershipOhsUseCase, membershipRepository } = makeSut();
            const error = new Error("Failed to find membership");
            membershipRepository.findByUserAndCompany.mockRejectedValue(error);
            await expect(removeMembershipOhsUseCase.execute(makeInput())).rejects.toThrow(error);
            expect(membershipRepository.findByUserAndCompany).toHaveBeenCalledTimes(1);
            expect(membershipRepository.delete).not.toHaveBeenCalled();
        });

        it("should propagate errors when deleting the membership fails", async () => {
            const { removeMembershipOhsUseCase, membershipRepository } = makeSut();
            const input = makeInput();
            const error = new Error("Failed to delete membership");
            membershipRepository.findByUserAndCompany.mockResolvedValue(mockMembership());
            membershipRepository.delete.mockRejectedValue(error);
            await expect(removeMembershipOhsUseCase.execute(input)).rejects.toThrow(error);
            expect(membershipRepository.findByUserAndCompany).toHaveBeenCalledTimes(1);
            expect(membershipRepository.findByUserAndCompany).toHaveBeenCalledWith(input.userId, input.companyId);
            expect(membershipRepository.delete).toHaveBeenCalledTimes(1);
            expect(membershipRepository.delete).toHaveBeenCalledWith(input.userId, input.companyId);
        });
    });
});
