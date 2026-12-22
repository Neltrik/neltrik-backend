import { Redis } from "ioredis";

import { KeyValueStorage } from "./";

jest.mock("ioredis", () => ({
    Redis: jest.fn().mockImplementation(() => ({ set: jest.fn(), get: jest.fn(), del: jest.fn() })),
}));

describe("KeyValueStorage", () => {
    const makeSut = () => {
        const redis = new Redis();
        const setMock = jest.spyOn(redis, "set");
        const getMock = jest.spyOn(redis, "get");
        const delMock = jest.spyOn(redis, "del");
        const sut = new KeyValueStorage(redis);
        return { sut, redis, setMock, getMock, delMock };
    };

    beforeEach(() => jest.clearAllMocks());

    describe("set", () => {
        it("should store a value without expiration", async () => {
            const { sut, setMock } = makeSut();
            setMock.mockResolvedValue("OK");
            await sut.set("user-id", "user-value");
            expect(setMock).toHaveBeenCalledTimes(1);
            expect(setMock).toHaveBeenCalledWith("user-id", "user-value");
        });

        it("should store a value with expiration", async () => {
            const { sut, setMock } = makeSut();
            setMock.mockResolvedValue("OK");
            await sut.set("user-id", "user-value", 3600);
            expect(setMock).toHaveBeenCalledTimes(1);
            expect(setMock).toHaveBeenCalledWith("user-id", "user-value", "EX", 3600);
        });

        it("should store a value without expiration when TTL is zero", async () => {
            const { sut, setMock } = makeSut();
            setMock.mockResolvedValue("OK");
            await sut.set("user-id", "user-value", 0);
            expect(setMock).toHaveBeenCalledWith("user-id", "user-value");
        });

        it("should propagate Redis errors", async () => {
            const { sut, setMock } = makeSut();
            setMock.mockRejectedValue(new Error("Redis set failed"));
            await expect(sut.set("user-id", "user-value")).rejects.toThrow("Redis set failed");
        });
    });

    describe("get", () => {
        it("should return the stored value", async () => {
            const { sut, getMock } = makeSut();
            getMock.mockResolvedValue("user-value");
            const result = await sut.get("user-id");
            expect(getMock).toHaveBeenCalledTimes(1);
            expect(getMock).toHaveBeenCalledWith("user-id");
            expect(result).toBe("user-value");
        });

        it("should return null when the key does not exist", async () => {
            const { sut, getMock } = makeSut();
            getMock.mockResolvedValue(null);
            const result = await sut.get("non-existent-key");
            expect(getMock).toHaveBeenCalledWith("non-existent-key");
            expect(result).toBeNull();
        });

        it("should propagate Redis errors", async () => {
            const { sut, getMock } = makeSut();
            getMock.mockRejectedValue(new Error("Redis get failed"));
            await expect(sut.get("user-id")).rejects.toThrow("Redis get failed");
        });
    });

    describe("delete", () => {
        it("should delete a key", async () => {
            const { sut, delMock } = makeSut();
            delMock.mockResolvedValue(1);
            await sut.delete("user-id");
            expect(delMock).toHaveBeenCalledTimes(1);
            expect(delMock).toHaveBeenCalledWith("user-id");
        });

        it("should propagate Redis errors", async () => {
            const { sut, delMock } = makeSut();
            delMock.mockRejectedValue(new Error("Redis delete failed"));
            await expect(sut.delete("user-id")).rejects.toThrow("Redis delete failed");
        });
    });
});
