import type { Membership } from "../../../../domain/entities";
import { MembershipNotFoundError } from "../../../../domain/errors";
import { MembershipRepositorySpy } from "../../../../test-doubles";
import { GetMembershipOhsUseCase } from "./index";

describe("GetMembershipOhsUseCase", () => {
    const makeSut = () => {
        const membershipRepository = new MembershipRepositorySpy();
        const getMembershipOhsUseCase = new GetMembershipOhsUseCase(membershipRepository);
        return { getMembershipOhsUseCase, membershipRepository };
    };
    const makeInput = (): string => "membership-id";
    const mockMembership = () =>
        ({
            id: "membership-id",
            tenantId: "tenant-id",
            companyId: "company-id",
            userId: "user-id",
            roleId: "role-id",
        }) as Membership;

    describe("execute", () => {
        it("should return the membership when it exists", async () => {
            const { getMembershipOhsUseCase, membershipRepository } = makeSut();
            const id = makeInput();
            const membership = mockMembership();
            membershipRepository.findById.mockResolvedValue(membership);
            await expect(getMembershipOhsUseCase.execute(id)).resolves.toEqual({ membership });
            expect(membershipRepository.findById).toHaveBeenCalledWith(id);
            expect(membershipRepository.findById).toHaveBeenCalledTimes(1);
        });

        it("should throw MembershipNotFoundError when the membership does not exist", async () => {
            const { getMembershipOhsUseCase, membershipRepository } = makeSut();
            const id = makeInput();
            membershipRepository.findById.mockResolvedValue(null);
            await expect(getMembershipOhsUseCase.execute(id)).rejects.toThrow(MembershipNotFoundError);
            expect(membershipRepository.findById).toHaveBeenCalledWith(id);
            expect(membershipRepository.findById).toHaveBeenCalledTimes(1);
        });

        it("should propagate errors when finding the membership fails", async () => {
            const { getMembershipOhsUseCase, membershipRepository } = makeSut();
            const id = makeInput();
            const error = new Error("Operation failed");
            membershipRepository.findById.mockRejectedValue(error);
            await expect(getMembershipOhsUseCase.execute(id)).rejects.toThrow(error);
            expect(membershipRepository.findById).toHaveBeenCalledWith(id);
            expect(membershipRepository.findById).toHaveBeenCalledTimes(1);
        });
    });
});
