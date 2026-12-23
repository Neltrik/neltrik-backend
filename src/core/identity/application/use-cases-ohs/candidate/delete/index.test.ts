import { UserNotFoundError } from "../../../../domain/errors";
import { CandidateRepositorySpy } from "../../../../test-doubles";
import { DeleteCandidateOhsUseCase } from "./index";

describe("DeleteCandidateOhsUseCase", () => {
    const makeSut = () => {
        const candidateRepository = new CandidateRepositorySpy();
        const useCase = new DeleteCandidateOhsUseCase(candidateRepository);
        return { useCase, candidateRepository };
    };

    it("should delete a candidate successfully", async () => {
        const { useCase, candidateRepository } = makeSut();
        candidateRepository.get.mockResolvedValue({ id: "candidate-id" } as Awaited<
            ReturnType<CandidateRepositorySpy["get"]>
        >);
        candidateRepository.delete.mockResolvedValue(undefined);
        const result = await useCase.execute("candidate-id");
        expect(candidateRepository.get).toHaveBeenCalledTimes(1);
        expect(candidateRepository.get).toHaveBeenCalledWith("candidate-id");
        expect(candidateRepository.delete).toHaveBeenCalledTimes(1);
        expect(candidateRepository.delete).toHaveBeenCalledWith("candidate-id");
        expect(result).toEqual({ id: "candidate-id" });
    });

    it("should throw UserNotFoundError when candidate does not exist", async () => {
        const { useCase, candidateRepository } = makeSut();
        candidateRepository.get.mockResolvedValue(null);
        await expect(useCase.execute("candidate-id")).rejects.toThrow(UserNotFoundError);
        expect(candidateRepository.get).toHaveBeenCalledTimes(1);
        expect(candidateRepository.get).toHaveBeenCalledWith("candidate-id");
        expect(candidateRepository.delete).not.toHaveBeenCalled();
    });

    it("should propagate repository errors when getting candidate", async () => {
        const { useCase, candidateRepository } = makeSut();
        candidateRepository.get.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute("candidate-id")).rejects.toThrow("Database error");
        expect(candidateRepository.get).toHaveBeenCalledTimes(1);
        expect(candidateRepository.get).toHaveBeenCalledWith("candidate-id");
        expect(candidateRepository.delete).not.toHaveBeenCalled();
    });

    it("should propagate repository errors when deleting candidate", async () => {
        const { useCase, candidateRepository } = makeSut();
        candidateRepository.get.mockResolvedValue({ id: "candidate-id" } as Awaited<
            ReturnType<CandidateRepositorySpy["get"]>
        >);
        candidateRepository.delete.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute("candidate-id")).rejects.toThrow("Database error");
        expect(candidateRepository.get).toHaveBeenCalledTimes(1);
        expect(candidateRepository.get).toHaveBeenCalledWith("candidate-id");
        expect(candidateRepository.delete).toHaveBeenCalledTimes(1);
        expect(candidateRepository.delete).toHaveBeenCalledWith("candidate-id");
    });
});
