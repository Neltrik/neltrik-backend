import { Injectable } from "@nestjs/common";

import { AuthenticationSessionApi } from "@/core/authentication/api";
import { LOCALES, NOTIFICATION_CHANNEL, NOTIFICATION_CODES, NotificationApi } from "@/core/notifications/api";
import { JobScheduler } from "@/shared/jobs";

import { CandidateAlreadyDeletedError, UserNotFoundError } from "../../../../domain/errors";
import { CandidateRepository } from "../../../../domain/interfaces";
import {
    CANDIDATE_DELETED_JOB,
    CANDIDATE_DELETED_QUEUE,
    type CandidateDeletedJobPayload,
} from "../../../../domain/types";

@Injectable()
export class SoftDeleteCandidateUseCase {
    constructor(
        private readonly authenticationSessionApi: AuthenticationSessionApi,
        private readonly notificationApi: NotificationApi,
        private readonly jobScheduler: JobScheduler,
        private readonly candidateRepository: CandidateRepository,
    ) {}

    public async execute(id: string): Promise<void> {
        const candidate = await this.candidateRepository.get(id);
        if (!candidate) {
            throw new UserNotFoundError();
        }
        if (candidate.isDeleted) {
            throw new CandidateAlreadyDeletedError();
        }
        await this.authenticationSessionApi.revokeAllSessions(candidate.id);
        candidate.softDelete();
        await this.candidateRepository.update(candidate);
        const payload: CandidateDeletedJobPayload = {
            candidateId: candidate.id,
            cvFileId: candidate.cvFileId,
        };
        await this.jobScheduler.enqueue(CANDIDATE_DELETED_QUEUE, CANDIDATE_DELETED_JOB, payload, {
            attempts: 3,
            backoff: { type: "fixed", delayMs: 2000 },
        });
        await this.notificationApi.send({
            recipientId: candidate.id,
            recipientEmail: candidate.email.value,
            code: NOTIFICATION_CODES.ACCOUNT_DELETED,
            channels: [NOTIFICATION_CHANNEL.EMAIL],
            payload: { name: candidate.name, email: candidate.email.value },
            locale: LOCALES.ES_CO,
        });
    }
}
