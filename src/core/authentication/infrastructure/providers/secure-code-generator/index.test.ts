import { randomInt } from "crypto";

import { SecureCodeGenerator } from "./index";

jest.mock("crypto", () => {
    const actualCrypto: typeof crypto = jest.requireActual("crypto");
    return { ...actualCrypto, randomInt: jest.fn() };
});

describe("SecureCodeGenerator", () => {
    const makeSut = () => {
        const sut = new SecureCodeGenerator();
        return { sut };
    };

    beforeEach(() => jest.clearAllMocks());

    describe("generate", () => {
        it("should generate a six-digit secure code by default", () => {
            const { sut } = makeSut();
            (randomInt as jest.Mock).mockReturnValue(123456);
            const result = sut.generate();
            expect(randomInt).toHaveBeenCalledTimes(1);
            expect(randomInt).toHaveBeenCalledWith(100000, 1000000);
            expect(result).toBe("123456");
        });

        it("should generate a secure code with the specified length", () => {
            const { sut } = makeSut();
            (randomInt as jest.Mock).mockReturnValue(1234);
            const result = sut.generate(4);
            expect(randomInt).toHaveBeenCalledTimes(1);
            expect(randomInt).toHaveBeenCalledWith(1000, 10000);
            expect(result).toBe("1234");
        });

        it("should generate a secure code with length one", () => {
            const { sut } = makeSut();
            (randomInt as jest.Mock).mockReturnValue(5);
            const result = sut.generate(1);
            expect(randomInt).toHaveBeenCalledWith(1, 10);
            expect(result).toBe("5");
        });

        it("should return the generated code as a string", () => {
            const { sut } = makeSut();
            (randomInt as jest.Mock).mockReturnValue(987654);
            const result = sut.generate();
            expect(typeof result).toBe("string");
            expect(result).toBe("987654");
        });

        it("should throw an error when length is zero", () => {
            const { sut } = makeSut();
            expect(() => sut.generate(0)).toThrow("Length must be greater than 0");
            expect(randomInt).not.toHaveBeenCalled();
        });

        it("should throw an error when length is negative", () => {
            const { sut } = makeSut();
            expect(() => sut.generate(-1)).toThrow("Length must be greater than 0");
            expect(randomInt).not.toHaveBeenCalled();
        });
    });
});
