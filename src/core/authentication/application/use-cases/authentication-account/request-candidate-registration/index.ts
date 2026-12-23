import { Injectable } from "@nestjs/common";

import { CandidateApi } from "@/core/identity/api";
import { LOCALES, NOTIFICATION_CHANNEL, NOTIFICATION_CODES, NotificationApi } from "@/core/notifications/api";
import { KeyValueStorageProvider, RedisKeys } from "@/shared/redis";
import { Phone } from "@/shared/value-objects";

import { PasswordHasherProvider, SecureCodeGeneratorProvider } from "../../../../domain/interfaces";
import { type RequestCandidateRegistrationInput } from "./input";

@Injectable()
export class RequestCandidateRegistrationUseCase {
    constructor(
        private readonly candidateApi: CandidateApi,
        private readonly notificationApi: NotificationApi,
        private readonly keyValueStorage: KeyValueStorageProvider,
        private readonly passwordHasher: PasswordHasherProvider,
        private readonly codeGenerator: SecureCodeGeneratorProvider,
    ) {}

    public async execute(input: RequestCandidateRegistrationInput): Promise<void> {
        await this.candidateApi.validateEmailAvailability(input.email);
        if (input.phone) {
            Phone.create(input.phone);
        }
        const passwordHash = await this.passwordHasher.hash(input.password);
        const verificationCode = this.codeGenerator.generate();
        const pendingData = {
            email: input.email,
            passwordHash,
            firstName: input.firstName,
            lastName: input.lastName,
            phone: input.phone ?? null,
            verificationCode,
        };
        const key = RedisKeys.pendingRegistration(input.email);
        await this.keyValueStorage.set(key, JSON.stringify(pendingData), 900);
        await this.notificationApi.send({
            recipientEmail: input.email,
            code: NOTIFICATION_CODES.EMAIL_VERIFICATION_CANDIDATE,
            channels: [NOTIFICATION_CHANNEL.EMAIL],
            payload: { firstName: input.firstName, lastName: input.lastName, verificationCode },
            locale: LOCALES.ES_CO,
        });
    }
}
