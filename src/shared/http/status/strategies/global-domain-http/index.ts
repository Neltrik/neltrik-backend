import { HttpStatus, Injectable } from "@nestjs/common";

import {
    EmailLimitExceededError,
    ForbiddenError,
    OptimisticLockError,
    StorageLimitExceededError,
    UnauthorizedError,
    UserLimitExceededError,
} from "@/shared/errors";

import { HttpStatusStrategy } from "../../contracts";

@Injectable()
export class GlobalDomainHttpStatusStrategy extends HttpStatusStrategy {
    public supports(exception: unknown): boolean {
        return (
            exception instanceof EmailLimitExceededError ||
            exception instanceof ForbiddenError ||
            exception instanceof OptimisticLockError ||
            exception instanceof StorageLimitExceededError ||
            exception instanceof UnauthorizedError ||
            exception instanceof UserLimitExceededError
        );
    }

    public resolve(exception: unknown): number {
        if (exception instanceof EmailLimitExceededError) {
            return HttpStatus.TOO_MANY_REQUESTS;
        }
        if (exception instanceof ForbiddenError) {
            return HttpStatus.FORBIDDEN;
        }
        if (exception instanceof OptimisticLockError) {
            return HttpStatus.CONFLICT;
        }
        if (exception instanceof StorageLimitExceededError) {
            return HttpStatus.TOO_MANY_REQUESTS;
        }
        if (exception instanceof UnauthorizedError) {
            return HttpStatus.UNAUTHORIZED;
        }
        if (exception instanceof UserLimitExceededError) {
            return HttpStatus.TOO_MANY_REQUESTS;
        }
        return HttpStatus.BAD_REQUEST;
    }
}
