import { Candidate } from "../../../../domain/entities";
import { UserNotFoundError } from "../../../../domain/errors";
import { Email, Phone } from "../../../../domain/value-objects";
import { CandidateRepositorySpy } from "../../../../test-doubles";
import { UpdateCandidateUseCase } from "./index";
import type { UpdateCandidateInput } from "./input";

describe("UpdateCandidateUseCase", () => {
    const makeSut = () => {
        const candidateRepository = new CandidateRepositorySpy();
        const useCase = new UpdateCandidateUseCase(candidateRepository);
        return { useCase, candidateRepository };
    };
    const candidate = Candidate.restore({
        id: "candidate-id",
        name: "John Doe",
        email: Email.create("john.doe@example.com"),
        phone: Phone.create("+573001234567"),
        cvFileId: "cv-file-id",
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
        version: 1,
    });

    const input: UpdateCandidateInput = {
        candidateId: "candidate-id",
        name: "Jane Doe",
        phone: "+573009876543",
        cvFileId: "new-cv-file-id",
    };

    describe("execute", () => {
        it("should update the candidate successfully", async () => {
            const sut = makeSut();
            sut.candidateRepository.get.mockResolvedValue(candidate);
            await expect(sut.useCase.execute(input)).resolves.toEqual({ success: true });
            expect(sut.candidateRepository.get).toHaveBeenCalledTimes(1);
            expect(sut.candidateRepository.get).toHaveBeenCalledWith(input.candidateId);
            expect(sut.candidateRepository.update).toHaveBeenCalledTimes(1);
            const updatedCandidate = sut.candidateRepository.update.mock.calls[0]![0];
            expect(updatedCandidate).toBeInstanceOf(Candidate);
            expect(updatedCandidate.id).toBe(input.candidateId);
            expect(updatedCandidate.name).toBe(input.name);
            expect(updatedCandidate.phone?.value).toBe(input.phone);
            expect(updatedCandidate.cvFileId).toBe(input.cvFileId);
        });

        it("should update the candidate name only", async () => {
            const sut = makeSut();
            sut.candidateRepository.get.mockResolvedValue(candidate);
            const { phone: _phone, cvFileId: _cvFileId, ...inputWithoutOptionalFields } = input;
            await expect(sut.useCase.execute(inputWithoutOptionalFields)).resolves.toEqual({ success: true });
            const updatedCandidate = sut.candidateRepository.update.mock.calls[0]![0];
            expect(updatedCandidate.name).toBe(input.name);
            expect(updatedCandidate.phone?.value).toBe(candidate.phone?.value);
            expect(updatedCandidate.cvFileId).toBe(candidate.cvFileId);
        });

        it("should update the candidate phone only", async () => {
            const sut = makeSut();
            sut.candidateRepository.get.mockResolvedValue(candidate);
            const updateInput: UpdateCandidateInput = { candidateId: input.candidateId, phone: "+573009876543" };
            await expect(sut.useCase.execute(updateInput)).resolves.toEqual({ success: true });
            const updatedCandidate = sut.candidateRepository.update.mock.calls[0]![0];
            expect(updatedCandidate.name).toBe(candidate.name);
            expect(updatedCandidate.phone?.value).toBe(updateInput.phone);
            expect(updatedCandidate.cvFileId).toBe(candidate.cvFileId);
        });

        it("should update the candidate cvFileId only", async () => {
            const sut = makeSut();
            sut.candidateRepository.get.mockResolvedValue(candidate);
            const updateInput: UpdateCandidateInput = { candidateId: input.candidateId, cvFileId: "new-cv-file-id" };
            await expect(sut.useCase.execute(updateInput)).resolves.toEqual({ success: true });
            const updatedCandidate = sut.candidateRepository.update.mock.calls[0]![0];
            expect(updatedCandidate.name).toBe(candidate.name);
            expect(updatedCandidate.phone?.value).toBe(candidate.phone?.value);
            expect(updatedCandidate.cvFileId).toBe(updateInput.cvFileId);
        });

        it("should throw UserNotFoundError when the candidate does not exist", async () => {
            const sut = makeSut();
            sut.candidateRepository.get.mockResolvedValue(null);
            await expect(sut.useCase.execute(input)).rejects.toThrow(UserNotFoundError);
            expect(sut.candidateRepository.get).toHaveBeenCalledTimes(1);
            expect(sut.candidateRepository.get).toHaveBeenCalledWith(input.candidateId);
            expect(sut.candidateRepository.update).not.toHaveBeenCalled();
        });

        it.each([
            [
                "candidate repository get",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.candidateRepository.get.mockRejectedValue(new Error("Get error")),
                "Get error",
            ],
            [
                "candidate repository update",
                (sut: ReturnType<typeof makeSut>) => {
                    sut.candidateRepository.get.mockResolvedValue(candidate);
                    sut.candidateRepository.update.mockRejectedValue(new Error("Update error"));
                },
                "Update error",
            ],
        ])("should propagate %s errors", async (_source, setup, error) => {
            const sut = makeSut();
            setup(sut);
            await expect(sut.useCase.execute(input)).rejects.toThrow(error);
        });
    });
});
