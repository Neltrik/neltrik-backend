import { Injectable } from "@nestjs/common";

import { TenantSubscriptionApi } from "@/core/billing/api";
import { MembershipApi } from "@/core/company/api";
import { UserApi } from "@/core/identity/api";
import { InvitationApi } from "@/core/tenant/api";
import { UserLimitExceededError } from "@/shared/errors";
import { IdGenerator } from "@/shared/id-generator";
import { SagaOrchestrator, type SagaStep } from "@/shared/saga";

import { AuthenticationAccount } from "../../../../domain/entities";
import { EmailMismatchError } from "../../../../domain/errors";
import {
    AuthenticationAccountRepository,
    AuthenticationStrategyFactory,
    type ProviderAuthenticationStrategy,
} from "../../../../domain/interfaces";
import { PasswordHash } from "../../../../domain/value-objects";
import { type RegisterInput } from "./input";
import { type RegisterOutput } from "./output";
import type { RegisterSagaContext, RegisterStepResult } from "./types";

@Injectable()
export class RegisterOrganizationUserUseCase {
    constructor(
        private readonly tenantSubscriptionApi: TenantSubscriptionApi,
        private readonly membershipApi: MembershipApi,
        private readonly userApi: UserApi,
        private readonly invitationApi: InvitationApi,
        private readonly idGenerator: IdGenerator,
        private readonly accountRepository: AuthenticationAccountRepository,
        private readonly strategyFactory: AuthenticationStrategyFactory,
    ) {}

    public async execute(input: RegisterInput): Promise<RegisterOutput> {
        const invitation = await this.invitationApi.validate(input.invitationToken);
        if (input.email !== invitation.recipient) {
            throw new EmailMismatchError();
        }
        const plan = await this.tenantSubscriptionApi.get(invitation.tenantId);
        if (plan.maxUsers !== null) {
            const users = await this.userApi.list();
            if (users.length >= plan.maxUsers) {
                throw new UserLimitExceededError();
            }
        }
        const strategy = this.strategyFactory.create(input.provider);
        const now = new Date();
        const steps = [
            this.createUserStep(input, invitation),
            this.createMembershipStep(invitation),
            this.createAccountStep(input, strategy, now),
            this.createConsumeInvitationStep(input),
        ];
        const context = await SagaOrchestrator.execute<RegisterSagaContext>(steps, {});
        return { accountId: context.id! };
    }

    private createUserStep(
        input: RegisterInput,
        invitation: Awaited<ReturnType<InvitationApi["validate"]>>,
    ): SagaStep<RegisterStepResult> {
        return {
            execute: async (context: RegisterSagaContext) => {
                const user = await this.userApi.create({
                    tenantId: invitation.tenantId,
                    email: input.email,
                    firstName: input.firstName,
                    lastName: input.lastName,
                });
                context.userId = user.id;
            },
            compensate: async (context: RegisterSagaContext) => {
                if (context.userId) {
                    await this.userApi.delete(context.userId);
                }
            },
        };
    }

    private createMembershipStep(
        invitation: Awaited<ReturnType<InvitationApi["validate"]>>,
    ): SagaStep<RegisterStepResult> {
        return {
            execute: async (context: RegisterSagaContext) => {
                await this.membershipApi.create({
                    companyId: invitation.companyId,
                    roleId: invitation.roleId,
                    tenantId: invitation.tenantId,
                    userId: context.userId!,
                });
                context.membershipCreated = true;
            },
            compensate: async (context: RegisterSagaContext) => {
                if (context.membershipCreated) {
                    await this.membershipApi.delete({ userId: context.userId!, companyId: invitation.companyId });
                }
            },
        };
    }

    private createAccountStep(
        input: RegisterInput,
        strategy: ProviderAuthenticationStrategy,
        now: Date,
    ): SagaStep<RegisterStepResult> {
        return {
            execute: async (context: RegisterSagaContext) => {
                const { passwordHash } = await strategy.register(input.credentials);
                const account = AuthenticationAccount.create({
                    id: this.idGenerator.generate(),
                    userId: context.userId!,
                    provider: input.provider,
                    email: input.email,
                    passwordHash: passwordHash ? PasswordHash.create(passwordHash) : null,
                    createdAt: now,
                    updatedAt: now,
                });
                await this.accountRepository.create(account);
                context.id = account.id;
            },
            compensate: async (context: RegisterSagaContext) => {
                if (context.id) {
                    await this.accountRepository.delete(context.id);
                }
            },
        };
    }

    private createConsumeInvitationStep(input: RegisterInput): SagaStep<RegisterStepResult> {
        return {
            execute: async () => {
                await this.invitationApi.consume(input.invitationToken);
            },
        };
    }
}
