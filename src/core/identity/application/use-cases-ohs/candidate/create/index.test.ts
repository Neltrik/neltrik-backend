import type { IdGenerator } from "@/shared/id-generator";

import { Candidate } from "../../../../domain/entities";
import { CandidateRepositorySpy } from "../../../../test-doubles";
import { CreateCandidateOhsUseCase } from "./index";
import type { CreateCandidateOhsInput } from "./input";

describe("CreateCandidateOhsUseCase", () => {
    const makeSut = () => {
        const idGenerator = { generate: jest.fn().mockReturnValue("candidate-id") } satisfies IdGenerator;
        const candidateRepository = new CandidateRepositorySpy();
        const useCase = new CreateCandidateOhsUseCase(idGenerator, candidateRepository);
        return { useCase, idGenerator, candidateRepository };
    };
    const input: CreateCandidateOhsInput = {
        name: "John Doe",
        email: "john.doe@example.com",
        phone: "+573001234567",
        cvFileId: "cv-file-id",
    };

    describe("execute", () => {
        it("should create the candidate successfully", async () => {
            const sut = makeSut();
            sut.candidateRepository.create.mockImplementation((candidate) => Promise.resolve(candidate));
            await expect(sut.useCase.execute(input)).resolves.toEqual({ id: "candidate-id" });
            expect(sut.idGenerator.generate).toHaveBeenCalledTimes(1);
            expect(sut.candidateRepository.create).toHaveBeenCalledTimes(1);
            const createdCandidate = sut.candidateRepository.create.mock.lastCall?.[0];
            expect(createdCandidate).toBeDefined();
            expect(createdCandidate).toBeInstanceOf(Candidate);
            expect(createdCandidate?.id).toBe("candidate-id");
            expect(createdCandidate?.name).toBe(input.name);
            expect(createdCandidate?.email.value).toBe(input.email);
            expect(createdCandidate?.phone?.value).toBe(input.phone);
            expect(createdCandidate?.cvFileId).toBe(input.cvFileId);
        });

        it("should create the candidate without phone", async () => {
            const sut = makeSut();
            const { phone: _phone, ...inputWithoutPhone } = input;
            sut.candidateRepository.create.mockImplementation((candidate) => Promise.resolve(candidate));
            await expect(sut.useCase.execute(inputWithoutPhone)).resolves.toEqual({ id: "candidate-id" });
            const createdCandidate = sut.candidateRepository.create.mock.calls[0]![0];
            expect(createdCandidate.phone).toBeNull();
            expect(sut.idGenerator.generate).toHaveBeenCalledTimes(1);
            expect(sut.candidateRepository.create).toHaveBeenCalledTimes(1);
        });

        it("should create the candidate without cvFileId", async () => {
            const sut = makeSut();
            const { cvFileId: _cvFileId, ...inputWithoutCv } = input;
            sut.candidateRepository.create.mockImplementation((candidate) => Promise.resolve(candidate));
            await expect(sut.useCase.execute(inputWithoutCv)).resolves.toEqual({ id: "candidate-id" });
            const createdCandidate = sut.candidateRepository.create.mock.calls[0]![0];
            expect(createdCandidate.cvFileId).toBeNull();
        });

        it("should return the id returned by the repository", async () => {
            const sut = makeSut();
            sut.candidateRepository.create.mockImplementation((candidate) =>
                Promise.resolve(
                    Candidate.restore({
                        id: "repository-candidate-id",
                        name: candidate.name,
                        email: candidate.email,
                        phone: candidate.phone,
                        cvFileId: candidate.cvFileId,
                        createdAt: candidate.createdAt,
                        updatedAt: candidate.updatedAt,
                        deletedAt: candidate.deletedAt,
                        version: candidate.version,
                    }),
                ),
            );
            await expect(sut.useCase.execute(input)).resolves.toEqual({
                id: "repository-candidate-id",
            });
        });

        it.each([
            [
                "candidate repository",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.candidateRepository.create.mockRejectedValue(new Error("Creation error")),
                "Creation error",
            ],
        ])("should propagate %s errors", async (_source, setup, error) => {
            const sut = makeSut();
            setup(sut);
            await expect(sut.useCase.execute(input)).rejects.toThrow(error);
        });
    });
});
