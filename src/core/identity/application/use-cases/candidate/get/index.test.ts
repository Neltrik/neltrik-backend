import { Candidate } from "../../../../domain/entities";
import { UserNotFoundError } from "../../../../domain/errors";
import { Email, Phone } from "../../../../domain/value-objects";
import { CandidateRepositorySpy } from "../../../../test-doubles";
import { GetCandidateUseCase } from "./index";

describe("GetCandidateUseCase", () => {
    const makeSut = () => {
        const candidateRepository = new CandidateRepositorySpy();
        const useCase = new GetCandidateUseCase(candidateRepository);
        return { useCase, candidateRepository };
    };
    const candidate = Candidate.restore({
        id: "candidate-id",
        name: "John Doe",
        email: Email.create("john.doe@example.com"),
        phone: Phone.create("+573001234567"),
        cvFileId: "cv-file-id",
        createdAt: new Date("2025-01-01T10:00:00.000Z"),
        updatedAt: new Date("2025-01-02T10:00:00.000Z"),
        deletedAt: null,
        version: 1,
    });
    const candidateId = "candidate-id";

    describe("execute", () => {
        it("should get the candidate successfully", async () => {
            const sut = makeSut();
            sut.candidateRepository.get.mockResolvedValue(candidate);
            await expect(sut.useCase.execute(candidateId)).resolves.toEqual({
                id: candidate.id,
                name: candidate.name,
                email: candidate.email.value,
                phone: candidate.phone?.value ?? null,
                cvFileId: candidate.cvFileId,
                createdAt: candidate.createdAt,
                updatedAt: candidate.updatedAt,
            });
            expect(sut.candidateRepository.get).toHaveBeenCalledTimes(1);
            expect(sut.candidateRepository.get).toHaveBeenCalledWith(candidateId);
        });

        it("should get the candidate without phone", async () => {
            const sut = makeSut();
            const candidateWithoutPhone = Candidate.restore({
                id: "candidate-id",
                name: "John Doe",
                email: Email.create("john.doe@example.com"),
                phone: null,
                cvFileId: "cv-file-id",
                createdAt: new Date("2025-01-01T10:00:00.000Z"),
                updatedAt: new Date("2025-01-02T10:00:00.000Z"),
                deletedAt: null,
                version: 1,
            });
            sut.candidateRepository.get.mockResolvedValue(candidateWithoutPhone);
            await expect(sut.useCase.execute(candidateId)).resolves.toEqual({
                id: candidateWithoutPhone.id,
                name: candidateWithoutPhone.name,
                email: candidateWithoutPhone.email.value,
                phone: null,
                cvFileId: candidateWithoutPhone.cvFileId,
                createdAt: candidateWithoutPhone.createdAt,
                updatedAt: candidateWithoutPhone.updatedAt,
            });
            expect(sut.candidateRepository.get).toHaveBeenCalledTimes(1);
            expect(sut.candidateRepository.get).toHaveBeenCalledWith(candidateId);
        });

        it("should get the candidate without cvFileId", async () => {
            const sut = makeSut();
            const candidateWithoutCv = Candidate.restore({
                id: "candidate-id",
                name: "John Doe",
                email: Email.create("john.doe@example.com"),
                phone: Phone.create("+573001234567"),
                cvFileId: null,
                createdAt: new Date("2025-01-01T10:00:00.000Z"),
                updatedAt: new Date("2025-01-02T10:00:00.000Z"),
                deletedAt: null,
                version: 1,
            });
            sut.candidateRepository.get.mockResolvedValue(candidateWithoutCv);
            await expect(sut.useCase.execute(candidateId)).resolves.toEqual({
                id: candidateWithoutCv.id,
                name: candidateWithoutCv.name,
                email: candidateWithoutCv.email.value,
                phone: candidateWithoutCv.phone?.value ?? null,
                cvFileId: null,
                createdAt: candidateWithoutCv.createdAt,
                updatedAt: candidateWithoutCv.updatedAt,
            });
            expect(sut.candidateRepository.get).toHaveBeenCalledTimes(1);
            expect(sut.candidateRepository.get).toHaveBeenCalledWith(candidateId);
        });

        it("should throw UserNotFoundError when the candidate does not exist", async () => {
            const sut = makeSut();
            sut.candidateRepository.get.mockResolvedValue(null);
            await expect(sut.useCase.execute(candidateId)).rejects.toThrow(UserNotFoundError);
            expect(sut.candidateRepository.get).toHaveBeenCalledTimes(1);
            expect(sut.candidateRepository.get).toHaveBeenCalledWith(candidateId);
        });

        it("should propagate candidate repository get errors", async () => {
            const sut = makeSut();
            sut.candidateRepository.get.mockRejectedValue(new Error("Get error"));
            await expect(sut.useCase.execute(candidateId)).rejects.toThrow("Get error");
            expect(sut.candidateRepository.get).toHaveBeenCalledTimes(1);
            expect(sut.candidateRepository.get).toHaveBeenCalledWith(candidateId);
        });
    });
});
