import {
    CheckCandidateEmailAvailabilityOhsUseCaseSpy,
    CreateCandidateOhsUseCaseSpy,
    DeleteCandidateOhsUseCaseSpy,
} from "../../test-doubles";
import { CandidateApiImpl } from "./impl";

describe("CandidateApiImpl", () => {
    const makeSut = () => {
        const checkCandidateEmailAvailabilityOhsUseCase = new CheckCandidateEmailAvailabilityOhsUseCaseSpy();
        const createCandidateOhsUseCase = new CreateCandidateOhsUseCaseSpy();
        const deleteCandidateOhsUseCase = new DeleteCandidateOhsUseCaseSpy();
        const candidateApi = new CandidateApiImpl(
            checkCandidateEmailAvailabilityOhsUseCase,
            createCandidateOhsUseCase,
            deleteCandidateOhsUseCase,
        );
        return {
            candidateApi,
            checkCandidateEmailAvailabilityOhsUseCase,
            createCandidateOhsUseCase,
            deleteCandidateOhsUseCase,
        };
    };

    describe("create", () => {
        it("should create candidate successfully", async () => {
            const { candidateApi, createCandidateOhsUseCase } = makeSut();
            const input = {
                name: "John Doe",
                email: "john.doe@example.com",
                phone: "+573001234567",
                cvFileId: "cv-file-id",
            };
            createCandidateOhsUseCase.execute.mockResolvedValue({ id: "candidate-id" });
            await expect(candidateApi.create(input)).resolves.toEqual({ id: "candidate-id" });
            expect(createCandidateOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(createCandidateOhsUseCase.execute).toHaveBeenCalledWith(input);
        });

        it("should create candidate without optional fields", async () => {
            const { candidateApi, createCandidateOhsUseCase } = makeSut();
            const input = { name: "John Doe", email: "john.doe@example.com" };
            createCandidateOhsUseCase.execute.mockResolvedValue({ id: "candidate-id" });
            await expect(candidateApi.create(input)).resolves.toEqual({ id: "candidate-id" });
            expect(createCandidateOhsUseCase.execute).toHaveBeenCalledWith(input);
        });

        it("should propagate candidate creation errors", async () => {
            const { candidateApi, createCandidateOhsUseCase } = makeSut();
            const input = { name: "John Doe", email: "john.doe@example.com" };
            createCandidateOhsUseCase.execute.mockRejectedValue(new Error("Candidate creation failed"));
            await expect(candidateApi.create(input)).rejects.toThrow("Candidate creation failed");
            expect(createCandidateOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(createCandidateOhsUseCase.execute).toHaveBeenCalledWith(input);
        });
    });

    describe("delete", () => {
        it("should delete candidate successfully", async () => {
            const { candidateApi, deleteCandidateOhsUseCase } = makeSut();
            deleteCandidateOhsUseCase.execute.mockResolvedValue({ id: "candidate-id" });
            await expect(candidateApi.delete("candidate-id")).resolves.toEqual({ id: "candidate-id" });
            expect(deleteCandidateOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(deleteCandidateOhsUseCase.execute).toHaveBeenCalledWith("candidate-id");
        });

        it("should propagate candidate deletion errors", async () => {
            const { candidateApi, deleteCandidateOhsUseCase } = makeSut();
            deleteCandidateOhsUseCase.execute.mockRejectedValue(new Error("Candidate deletion failed"));
            await expect(candidateApi.delete("candidate-id")).rejects.toThrow("Candidate deletion failed");
            expect(deleteCandidateOhsUseCase.execute).toHaveBeenCalledTimes(1);
            expect(deleteCandidateOhsUseCase.execute).toHaveBeenCalledWith("candidate-id");
        });
    });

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
