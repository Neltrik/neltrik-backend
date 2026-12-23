import { Injectable } from "@nestjs/common";

import { CandidateApi } from "@/core/identity/api";
import { IdGenerator } from "@/shared/id-generator";
import { KeyValueStorageProvider, RedisKeys } from "@/shared/redis";
import { SagaOrchestrator, type SagaStep } from "@/shared/saga";

import { AuthenticationAccount } from "../../../../domain/entities";
import { EmailVerificationExpiredError, InvalidVerificationCodeError } from "../../../../domain/errors";
import { AuthenticationAccountRepository } from "../../../../domain/interfaces";
import { PasswordHash } from "../../../../domain/value-objects";
import { type VerifyCandidateRegistrationInput } from "./input";
import type { PendingRegistrationData, VerifyRegistrationSagaContext, VerifyRegistrationStepResult } from "./types";

@Injectable()
export class VerifyCandidateRegistrationUseCase {
    constructor(
        private readonly candidateApi: CandidateApi,
        private readonly idGenerator: IdGenerator,
        private readonly keyValueStorage: KeyValueStorageProvider,
        private readonly accountRepository: AuthenticationAccountRepository,
    ) {}

    public async execute(input: VerifyCandidateRegistrationInput): Promise<void> {
        const key = RedisKeys.pendingRegistration(input.email);
        const storedData = await this.keyValueStorage.get(key);
        if (!storedData) {
            throw new EmailVerificationExpiredError();
        }
        const pendingData = JSON.parse(storedData) as PendingRegistrationData;
        if (pendingData.verificationCode !== input.verificationCode) {
            throw new InvalidVerificationCodeError();
        }
        const now = new Date();
        const steps = [this.createCandidateStep(pendingData), this.createAccountStep(pendingData, now)];
        await SagaOrchestrator.execute<VerifyRegistrationSagaContext>(steps, {});
        await this.keyValueStorage.delete(key);
    }

    private createCandidateStep(pendingData: PendingRegistrationData): SagaStep<VerifyRegistrationStepResult> {
        return {
            execute: async (context: VerifyRegistrationSagaContext) => {
                const candidate = await this.candidateApi.create({
                    email: pendingData.email,
                    name: `${pendingData.firstName} ${pendingData.lastName}`,
                    ...(pendingData.phone !== undefined && { phone: pendingData.phone }),
                });
                context.candidateId = candidate.id;
            },
            compensate: async (context: VerifyRegistrationSagaContext) => {
                if (context.candidateId) {
                    await this.candidateApi.delete(context.candidateId);
                }
            },
        };
    }

    private createAccountStep(pendingData: PendingRegistrationData, now: Date): SagaStep<VerifyRegistrationStepResult> {
        return {
            execute: async (context: VerifyRegistrationSagaContext) => {
                const account = AuthenticationAccount.create({
                    id: this.idGenerator.generate(),
                    userId: context.candidateId!,
                    provider: pendingData.provider,
                    email: pendingData.email,
                    passwordHash: pendingData.passwordHash ? PasswordHash.create(pendingData.passwordHash) : null,
                    createdAt: now,
                    updatedAt: now,
                });
                await this.accountRepository.create(account);
                context.accountId = account.id;
            },
        };
    }
}
