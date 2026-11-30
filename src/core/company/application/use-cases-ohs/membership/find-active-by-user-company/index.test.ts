import type { Membership } from "../../../../domain/entities";
import { MembershipNotFoundError } from "../../../../domain/errors";
import { MembershipRepositorySpy } from "../../../../test-doubles";
import { FindActiveByUserAndCompanyOhsUseCase } from "./index";
import type { FindActiveByUserAndCompanyOhsInput } from "./input";

describe("FindActiveByUserAndCompanyOhsUseCase", () => {
    const makeSut = () => {
        const membershipRepository = new MembershipRepositorySpy();
        const findActiveByUserAndCompanyOhsUseCase = new FindActiveByUserAndCompanyOhsUseCase(membershipRepository);
        return { findActiveByUserAndCompanyOhsUseCase, membershipRepository };
    };
    const makeInput = (): FindActiveByUserAndCompanyOhsInput => ({ userId: "user-id", companyId: "company-id" });
    const mockMembership = () =>
        ({
            id: "membership-id",
            tenantId: "tenant-id",
            companyId: "company-id",
            userId: "user-id",
            roleId: "role-id",
        }) as Membership;

    describe("execute", () => {
        it("should return the membership when an active membership exists", async () => {
            const { findActiveByUserAndCompanyOhsUseCase, membershipRepository } = makeSut();
            const input = makeInput();
            const membership = mockMembership();
            membershipRepository.findActiveByUserAndCompany.mockResolvedValue(membership);
            await expect(findActiveByUserAndCompanyOhsUseCase.execute(input)).resolves.toEqual({ membership });
            expect(membershipRepository.findActiveByUserAndCompany).toHaveBeenCalledWith(input.userId, input.companyId);
            expect(membershipRepository.findActiveByUserAndCompany).toHaveBeenCalledTimes(1);
        });

        it("should throw MembershipNotFoundError when an active membership does not exist", async () => {
            const { findActiveByUserAndCompanyOhsUseCase, membershipRepository } = makeSut();
            const input = makeInput();
            membershipRepository.findActiveByUserAndCompany.mockResolvedValue(null);
            await expect(findActiveByUserAndCompanyOhsUseCase.execute(input)).rejects.toThrow(MembershipNotFoundError);
            expect(membershipRepository.findActiveByUserAndCompany).toHaveBeenCalledWith(input.userId, input.companyId);
            expect(membershipRepository.findActiveByUserAndCompany).toHaveBeenCalledTimes(1);
        });

        it("should propagate errors when finding the active membership fails", async () => {
            const { findActiveByUserAndCompanyOhsUseCase, membershipRepository } = makeSut();
            const input = makeInput();
            const error = new Error("Operation failed");
            membershipRepository.findActiveByUserAndCompany.mockRejectedValue(error);
            await expect(findActiveByUserAndCompanyOhsUseCase.execute(input)).rejects.toThrow(error);
            expect(membershipRepository.findActiveByUserAndCompany).toHaveBeenCalledWith(input.userId, input.companyId);
            expect(membershipRepository.findActiveByUserAndCompany).toHaveBeenCalledTimes(1);
        });
    });
});
