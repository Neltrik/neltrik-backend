import { EmailAlreadyExistsError } from "../../../../domain/errors";
import { Email } from "../../../../domain/value-objects";
import { CandidateRepositorySpy } from "../../../../test-doubles";
import { CheckCandidateEmailAvailabilityOhsUseCase } from "./index";

describe("CheckCandidateEmailAvailabilityOhsUseCase", () => {
    const makeSut = () => {
        const candidateRepository = new CandidateRepositorySpy();
        candidateRepository.getByEmail.mockResolvedValue(null);
        const useCase = new CheckCandidateEmailAvailabilityOhsUseCase(candidateRepository);
        return { useCase, candidateRepository };
    };

    it("should complete successfully when the email is available", async () => {
        const { useCase, candidateRepository } = makeSut();
        await expect(useCase.execute("john.doe@example.com")).resolves.toBeUndefined();
        expect(candidateRepository.getByEmail).toHaveBeenCalledTimes(1);
        expect(candidateRepository.getByEmail).toHaveBeenCalledWith(Email.create("john.doe@example.com"));
    });

    it("should throw EmailAlreadyExistsError when the email already exists", async () => {
        const { useCase, candidateRepository } = makeSut();
        candidateRepository.getByEmail.mockResolvedValue({} as never);
        await expect(useCase.execute("john.doe@example.com")).rejects.toThrow(EmailAlreadyExistsError);
        expect(candidateRepository.getByEmail).toHaveBeenCalledTimes(1);
        expect(candidateRepository.getByEmail).toHaveBeenCalledWith(Email.create("john.doe@example.com"));
    });

    it("should propagate candidate repository errors", async () => {
        const { useCase, candidateRepository } = makeSut();
        candidateRepository.getByEmail.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute("john.doe@example.com")).rejects.toThrow("Database error");
        expect(candidateRepository.getByEmail).toHaveBeenCalledTimes(1);
        expect(candidateRepository.getByEmail).toHaveBeenCalledWith(Email.create("john.doe@example.com"));
    });
});
