export interface PendingRegistrationData {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    phone?: string;
    verificationCode: string;
    provider: string;
}

export interface VerifyRegistrationSagaResult {
    candidateId: string;
    accountId: string;
    email: string;
}

export type VerifyRegistrationStepResult = string | Partial<VerifyRegistrationSagaResult> | void;

export interface VerifyRegistrationSagaContext {
    candidateId?: string;
    accountId?: string;
}
