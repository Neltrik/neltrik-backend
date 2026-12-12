import { NotificationRepositorySpy } from "../../../../test-doubles";
import { ListNotificationsOhsUseCase } from "./index";

jest.mock("sanitize-html", () => jest.fn((html: string) => html));

describe("ListNotificationsOhsUseCase", () => {
    const makeSut = () => {
        const notificationRepository = new NotificationRepositorySpy();
        const useCase = new ListNotificationsOhsUseCase(notificationRepository);
        return { useCase, notificationRepository };
    };

    describe("execute", () => {
        it("should list notifications successfully", async () => {
            const sut = makeSut();
            const notifications = [{}, {}] as Awaited<ReturnType<NotificationRepositorySpy["listByEmail"]>>;
            sut.notificationRepository.listByEmail.mockResolvedValue(notifications);
            await expect(sut.useCase.execute()).resolves.toEqual(notifications);
            expect(sut.notificationRepository.listByEmail).toHaveBeenCalledTimes(1);
        });

        it("should return an empty array when there are no notifications", async () => {
            const sut = makeSut();
            sut.notificationRepository.listByEmail.mockResolvedValue([]);
            await expect(sut.useCase.execute()).resolves.toEqual([]);
            expect(sut.notificationRepository.listByEmail).toHaveBeenCalledTimes(1);
        });

        it("should propagate repository errors", async () => {
            const sut = makeSut();
            const error = new Error("Failed to list notifications");
            sut.notificationRepository.listByEmail.mockRejectedValue(error);
            await expect(sut.useCase.execute()).rejects.toBe(error);
            expect(sut.notificationRepository.listByEmail).toHaveBeenCalledTimes(1);
        });
    });
});
