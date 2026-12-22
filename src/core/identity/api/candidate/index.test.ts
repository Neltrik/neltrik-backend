import { CheckCandidateEmailAvailabilityOhsUseCaseSpy } from "../../test-doubles";
import { CandidateApiImpl } from "./impl";

describe("CandidateApiImpl", () => {
    const makeSut = () => {
        const checkCandidateEmailAvailabilityOhsUseCase = new CheckCandidateEmailAvailabilityOhsUseCaseSpy();
        const candidateApi = new CandidateApiImpl(checkCandidateEmailAvailabilityOhsUseCase);
        return { candidateApi, checkCandidateEmailAvailabilityOhsUseCase };
    };

    describe("validateEmailAvailability", () => {
        it("should validate email availability successfully", async () => {
            const { candidateApi, checkCandidateEmailAvailabilityOhsUseCase } = makeSut();
            await expect(candidateApi.validateEmailAvailability("john.doe@example.com")).resolves.toBeUndefined();
            expect(checkCandidateEmailAvailabilityOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(checkCandidateEmailAvailabilityOhsUseCase.execute).toHaveBeenCalledWith("john.doe@example.com");
        });

        it("should propagate email availability validation errors", async () => {
            const { candidateApi, checkCandidateEmailAvailabilityOhsUseCase } = makeSut();
            checkCandidateEmailAvailabilityOhsUseCase.execute.mockRejectedValue(new Error("Email already exists"));
            await expect(candidateApi.validateEmailAvailability("john.doe@example.com")).rejects.toThrow(
                "Email already exists",
            );
            expect(checkCandidateEmailAvailabilityOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(checkCandidateEmailAvailabilityOhsUseCase.execute).toHaveBeenCalledWith("john.doe@example.com");
        });
    });
});
