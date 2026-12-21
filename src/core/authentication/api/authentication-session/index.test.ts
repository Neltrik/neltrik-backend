import { RevokeAllSessionsOhsUseCaseSpy } from "../../test-doubles";
import { AuthenticationSessionApiImpl } from "./impl";

describe("AuthenticationSessionApiImpl", () => {
    const makeSut = () => {
        const revokeAllSessionsOhsUseCase = new RevokeAllSessionsOhsUseCaseSpy();
        const authenticationSessionApi = new AuthenticationSessionApiImpl(revokeAllSessionsOhsUseCase);
        return { authenticationSessionApi, revokeAllSessionsOhsUseCase };
    };

    describe("revokeAllSessions", () => {
        it("should revoke all sessions successfully", async () => {
            const { authenticationSessionApi, revokeAllSessionsOhsUseCase } = makeSut();
            const accountId = "account-id";
            revokeAllSessionsOhsUseCase.execute.mockResolvedValue(undefined);
            await expect(authenticationSessionApi.revokeAllSessions(accountId)).resolves.toBeUndefined();
            expect(revokeAllSessionsOhsUseCase.execute).toHaveBeenCalledWith(accountId);
            expect(revokeAllSessionsOhsUseCase.execute).toHaveBeenCalledTimes(1);
        });

        it("should propagate revocation errors", async () => {
            const { authenticationSessionApi, revokeAllSessionsOhsUseCase } = makeSut();
            revokeAllSessionsOhsUseCase.execute.mockRejectedValue(new Error("Session revocation failed"));
            await expect(authenticationSessionApi.revokeAllSessions("account-id")).rejects.toThrow(
                "Session revocation failed",
            );
        });
    });
});
