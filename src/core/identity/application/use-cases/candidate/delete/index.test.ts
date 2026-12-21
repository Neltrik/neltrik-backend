import { LOCALES, NOTIFICATION_CHANNEL, NOTIFICATION_CODES } from "@/core/notifications/api";
import { type JobScheduler } from "@/shared/jobs";

import { Candidate } from "../../../../domain/entities";
import { CandidateAlreadyDeletedError, UserNotFoundError } from "../../../../domain/errors";
import { CANDIDATE_DELETED_JOB, CANDIDATE_DELETED_QUEUE } from "../../../../domain/types";
import { Email, Phone } from "../../../../domain/value-objects";
import { AuthenticationSessionApiSpy, CandidateRepositorySpy, NotificationApiSpy } from "../../../../test-doubles";
import { SoftDeleteCandidateUseCase } from "./index";

describe("SoftDeleteCandidateUseCase", () => {
    const makeSut = () => {
        const authenticationSessionApi = new AuthenticationSessionApiSpy();
        const notificationApi = new NotificationApiSpy();
        const jobScheduler = {
            enqueue: jest.fn().mockResolvedValue(undefined),
        } as unknown as jest.Mocked<JobScheduler>;
        const candidateRepository = new CandidateRepositorySpy();
        const useCase = new SoftDeleteCandidateUseCase(
            authenticationSessionApi,
            notificationApi,
            jobScheduler,
            candidateRepository,
        );
        return { useCase, authenticationSessionApi, notificationApi, jobScheduler, candidateRepository };
    };

    const createCandidate = () =>
        Candidate.restore({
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

    describe("execute", () => {
        it("should soft delete the candidate successfully", async () => {
            const sut = makeSut();
            const candidate = createCandidate();
            sut.candidateRepository.get.mockResolvedValue(candidate);
            await sut.useCase.execute(candidate.id);
            expect(sut.candidateRepository.get).toHaveBeenCalledTimes(1);
            expect(sut.candidateRepository.get).toHaveBeenCalledWith(candidate.id);
            expect(sut.authenticationSessionApi.revokeAllSessions).toHaveBeenCalledTimes(1);
            expect(sut.authenticationSessionApi.revokeAllSessions).toHaveBeenCalledWith(candidate.id);
            expect(sut.candidateRepository.update).toHaveBeenCalledTimes(1);
            const deletedCandidate = sut.candidateRepository.update.mock.calls[0]?.[0];
            expect(deletedCandidate).toBeInstanceOf(Candidate);
            expect(deletedCandidate?.id).toBe(candidate.id);
            expect(deletedCandidate?.isDeleted).toBe(true);
            expect(sut.jobScheduler.enqueue).toHaveBeenCalledTimes(1);
            expect(sut.jobScheduler.enqueue).toHaveBeenCalledWith(
                CANDIDATE_DELETED_QUEUE,
                CANDIDATE_DELETED_JOB,
                { candidateId: candidate.id, cvFileId: candidate.cvFileId },
                { attempts: 3, backoff: { type: "fixed", delayMs: 2000 } },
            );
            expect(sut.notificationApi.send).toHaveBeenCalledTimes(1);
            expect(sut.notificationApi.send).toHaveBeenCalledWith({
                recipientId: candidate.id,
                recipientEmail: candidate.email.value,
                code: NOTIFICATION_CODES.ACCOUNT_DELETED,
                channels: [NOTIFICATION_CHANNEL.EMAIL],
                payload: { name: candidate.name, email: candidate.email.value },
                locale: LOCALES.ES_CO,
            });
        });

        it("should throw UserNotFoundError when candidate does not exist", async () => {
            const sut = makeSut();
            sut.candidateRepository.get.mockResolvedValue(null);
            await expect(sut.useCase.execute("candidate-id")).rejects.toThrow(UserNotFoundError);
            expect(sut.candidateRepository.get).toHaveBeenCalledTimes(1);
            expect(sut.candidateRepository.get).toHaveBeenCalledWith("candidate-id");
            expect(sut.authenticationSessionApi.revokeAllSessions).not.toHaveBeenCalled();
            expect(sut.candidateRepository.update).not.toHaveBeenCalled();
            expect(sut.jobScheduler.enqueue).not.toHaveBeenCalled();
            expect(sut.notificationApi.send).not.toHaveBeenCalled();
        });

        it("should throw CandidateAlreadyDeletedError when candidate is already deleted", async () => {
            const sut = makeSut();
            const candidate = Candidate.restore({
                id: "candidate-id",
                name: "John Doe",
                email: Email.create("john.doe@example.com"),
                phone: Phone.create("+573001234567"),
                cvFileId: "cv-file-id",
                createdAt: new Date(),
                updatedAt: new Date(),
                deletedAt: new Date(),
                version: 2,
            });
            sut.candidateRepository.get.mockResolvedValue(candidate);
            await expect(sut.useCase.execute(candidate.id)).rejects.toThrow(CandidateAlreadyDeletedError);
            expect(sut.authenticationSessionApi.revokeAllSessions).not.toHaveBeenCalled();
            expect(sut.candidateRepository.update).not.toHaveBeenCalled();
            expect(sut.jobScheduler.enqueue).not.toHaveBeenCalled();
            expect(sut.notificationApi.send).not.toHaveBeenCalled();
        });

        it("should revoke all candidate sessions before updating the candidate", async () => {
            const sut = makeSut();
            const candidate = createCandidate();
            sut.candidateRepository.get.mockResolvedValue(candidate);
            await sut.useCase.execute(candidate.id);
            const revokeOrder = sut.authenticationSessionApi.revokeAllSessions.mock.invocationCallOrder[0];
            const updateOrder = sut.candidateRepository.update.mock.invocationCallOrder[0];
            expect(revokeOrder).toBeLessThan(updateOrder!);
        });

        it("should enqueue the candidate deletion job before sending the notification", async () => {
            const sut = makeSut();
            const candidate = createCandidate();
            sut.candidateRepository.get.mockResolvedValue(candidate);
            await sut.useCase.execute(candidate.id);
            const enqueueOrder = sut.jobScheduler.enqueue.mock.invocationCallOrder[0];
            const notificationOrder = sut.notificationApi.send.mock.invocationCallOrder[0];
            expect(enqueueOrder).toBeLessThan(notificationOrder!);
        });

        it.each([
            [
                "candidate repository get",
                "Get error",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.candidateRepository.get.mockRejectedValue(new Error("Get error")),
            ],
            [
                "authentication session revoke",
                "Revoke error",
                (sut: ReturnType<typeof makeSut>) => {
                    sut.candidateRepository.get.mockResolvedValue(createCandidate());
                    sut.authenticationSessionApi.revokeAllSessions.mockRejectedValue(new Error("Revoke error"));
                },
            ],
            [
                "candidate repository update",
                "Update error",
                (sut: ReturnType<typeof makeSut>) => {
                    sut.candidateRepository.get.mockResolvedValue(createCandidate());
                    sut.candidateRepository.update.mockRejectedValue(new Error("Update error"));
                },
            ],
            [
                "job scheduler enqueue",
                "Enqueue error",
                (sut: ReturnType<typeof makeSut>) => {
                    sut.candidateRepository.get.mockResolvedValue(createCandidate());
                    sut.jobScheduler.enqueue.mockRejectedValue(new Error("Enqueue error"));
                },
            ],
            [
                "notification API",
                "Notification error",
                (sut: ReturnType<typeof makeSut>) => {
                    sut.candidateRepository.get.mockResolvedValue(createCandidate());
                    sut.notificationApi.send.mockRejectedValue(new Error("Notification error"));
                },
            ],
        ])("should propagate %s errors", async (_source, error, setup) => {
            const sut = makeSut();
            setup(sut);
            await expect(sut.useCase.execute("candidate-id")).rejects.toThrow(error);
        });
    });
});
