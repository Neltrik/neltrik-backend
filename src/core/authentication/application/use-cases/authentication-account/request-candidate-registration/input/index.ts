export interface RequestCandidateRegistrationInput {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    provider: string;
}
