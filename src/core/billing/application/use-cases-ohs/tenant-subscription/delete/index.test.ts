import { TenantSubscription } from "../../../../domain/entities";
import { TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import { TenantSubscriptionRepositorySpy } from "../../../../test-doubles";
import { DeleteTenantSubscriptionUseCase } from "./index";

describe("DeleteTenantSubscriptionUseCase", () => {
    const makeSut = () => {
        const tenantSubscriptionRepository = new TenantSubscriptionRepositorySpy();
        tenantSubscriptionRepository.get.mockResolvedValue(
            TenantSubscription.create({
                id: "subscription-id",
                tenantId: "tenant-id",
                planId: "plan-id",
                createdAt: new Date("2025-01-01T00:00:00.000Z"),
                updatedAt: new Date("2025-01-01T00:00:00.000Z"),
            }),
        );
        const useCase = new DeleteTenantSubscriptionUseCase(tenantSubscriptionRepository);
        return { useCase, tenantSubscriptionRepository };
    };
    const input = "subscription-id";

    describe("execute", () => {
        it("should delete the tenant subscription successfully", async () => {
            const sut = makeSut();
            sut.tenantSubscriptionRepository.delete.mockResolvedValue(undefined);
            await expect(sut.useCase.execute(input)).resolves.toBeUndefined();
            expect(sut.tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
            expect(sut.tenantSubscriptionRepository.get).toHaveBeenCalledWith(input);
            expect(sut.tenantSubscriptionRepository.delete).toHaveBeenCalledTimes(1);
            expect(sut.tenantSubscriptionRepository.delete).toHaveBeenCalledWith(input);
        });

        it("should throw TenantSubscriptionNotFoundError when subscription does not exist", async () => {
            const sut = makeSut();
            sut.tenantSubscriptionRepository.get.mockResolvedValue(null);
            await expect(sut.useCase.execute(input)).rejects.toThrow(TenantSubscriptionNotFoundError);
            expect(sut.tenantSubscriptionRepository.get).toHaveBeenCalledTimes(1);
            expect(sut.tenantSubscriptionRepository.get).toHaveBeenCalledWith(input);
            expect(sut.tenantSubscriptionRepository.delete).not.toHaveBeenCalled();
        });

        it.each([
            [
                "subscription retrieval",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.tenantSubscriptionRepository.get.mockRejectedValue(new Error("Retrieval error")),
                "Retrieval error",
            ],
            [
                "subscription deletion",
                (sut: ReturnType<typeof makeSut>) =>
                    sut.tenantSubscriptionRepository.delete.mockRejectedValue(new Error("Deletion error")),
                "Deletion error",
            ],
        ])("should propagate %s errors", async (_source, setup, error) => {
            const sut = makeSut();
            setup(sut);
            await expect(sut.useCase.execute(input)).rejects.toThrow(error);
        });
    });
});
