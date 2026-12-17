import { Injectable } from "@nestjs/common";

import { AUDIT_ACTION, AUDIT_RESOURCE, AUDIT_STATUS, AuditApi } from "@/core/audit/api";

import { CannotSuspendSelfError, UserNotFoundError } from "../../../../domain/errors";
import { OrganizationUserRepository } from "../../../../domain/interfaces";
import { SuspendUserInput } from "./input";

@Injectable()
export class SuspendOrganizationUserUseCase {
    constructor(
        private readonly auditApi: AuditApi,
        private readonly userRepository: OrganizationUserRepository,
    ) {}

    public async execute(input: SuspendUserInput): Promise<void> {
        if (input.actorUserId === input.targetUserId) {
            this.auditApi.record({
                action: AUDIT_ACTION.USER_SUSPENDED,
                resource: AUDIT_RESOURCE.USER,
                resourceId: input.targetUserId,
                userId: input.actorUserId,
                userEmail: null,
                tenantId: null,
                status: AUDIT_STATUS.FAILED,
                metadata: { reason: "cannot_suspend_self" },
            });
            throw new CannotSuspendSelfError();
        }
        const actor = await this.userRepository.get(input.actorUserId);
        if (!actor) {
            this.auditApi.record({
                action: AUDIT_ACTION.USER_SUSPENDED,
                resource: AUDIT_RESOURCE.USER,
                resourceId: input.targetUserId,
                userId: input.actorUserId,
                userEmail: null,
                tenantId: null,
                status: AUDIT_STATUS.FAILED,
                metadata: { targetUserId: input.targetUserId, reason: "actor_not_found" },
            });
            throw new UserNotFoundError();
        }
        const target = await this.userRepository.get(input.targetUserId);
        if (!target) {
            this.auditApi.record({
                action: AUDIT_ACTION.USER_SUSPENDED,
                resource: AUDIT_RESOURCE.USER,
                resourceId: input.targetUserId,
                userId: input.actorUserId,
                userEmail: actor.email.value,
                tenantId: actor.tenantId,
                status: AUDIT_STATUS.FAILED,
                metadata: { targetUserId: input.targetUserId, reason: "target_not_found" },
            });
            throw new UserNotFoundError();
        }
        target.suspend();
        await this.userRepository.update(target);
        this.auditApi.record({
            action: AUDIT_ACTION.USER_SUSPENDED,
            resource: AUDIT_RESOURCE.USER,
            resourceId: input.targetUserId,
            userId: input.actorUserId,
            userEmail: actor.email.value,
            tenantId: actor.tenantId,
            status: AUDIT_STATUS.SUCCESS,
            metadata: { targetUserId: input.targetUserId },
        });
    }
}
