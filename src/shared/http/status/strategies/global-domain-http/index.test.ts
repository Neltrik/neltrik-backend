import { HttpStatus } from "@nestjs/common";

import {
    EmailLimitExceededError,
    ForbiddenError,
    OptimisticLockError,
    StorageLimitExceededError,
    UnauthorizedError,
    UserLimitExceededError,
} from "@/shared/errors";

import { GlobalDomainHttpStatusStrategy } from "./";

describe("GlobalDomainHttpStatusStrategy", () => {
    const makeSut = () => new GlobalDomainHttpStatusStrategy();

    afterEach(() => {
        jest.restoreAllMocks();
    });

    describe("supports", () => {
        it.each([
            ["email limit", EmailLimitExceededError],
            ["forbidden", ForbiddenError],
            ["optimistic lock", OptimisticLockError],
            ["storage limit", StorageLimitExceededError],
            ["unauthorized", UnauthorizedError],
            ["user limit", UserLimitExceededError],
        ])("should support %s errors", (_name, ErrorClass) => {
            const strategy = makeSut();
            expect(strategy.supports(new ErrorClass())).toBe(true);
        });

        it.each([new Error("Unexpected error"), "Unexpected error", null, undefined])(
            "should not support unknown exceptions",
            (exception) => {
                const strategy = makeSut();
                expect(strategy.supports(exception)).toBe(false);
            },
        );
    });

    describe("resolve", () => {
        it.each([
            [new EmailLimitExceededError(), HttpStatus.TOO_MANY_REQUESTS],
            [new ForbiddenError(), HttpStatus.FORBIDDEN],
            [new OptimisticLockError(), HttpStatus.CONFLICT],
            [new StorageLimitExceededError(), HttpStatus.TOO_MANY_REQUESTS],
            [new UnauthorizedError(), HttpStatus.UNAUTHORIZED],
            [new UserLimitExceededError(), HttpStatus.TOO_MANY_REQUESTS],
        ])("should resolve the correct HTTP status", (exception, expectedStatus) => {
            const strategy = makeSut();
            expect(strategy.resolve(exception)).toBe(expectedStatus);
        });

        it.each([new Error("Unexpected error"), "Unexpected error", null, undefined])(
            "should return bad request for unsupported exceptions",
            (exception) => {
                const strategy = makeSut();
                expect(strategy.resolve(exception)).toBe(HttpStatus.BAD_REQUEST);
            },
        );
    });
});
