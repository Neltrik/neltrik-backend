import {
    type CreateTenantSubscriptionResultDto,
    type GetActiveTenantSubscriptionResponseDto,
    type GetPlanLimitsResponseDto,
    type GetTenantPlanResponseDto,
    PlanApi,
    TenantSubscriptionApi,
} from "@/core/billing/api";
import type {
    FindActiveByUserAndCompanyResultDto,
    GetMembershipResultDto,
    MembershipResultDto,
    RemoveMembershipResultDto,
} from "@/core/company/api";
import { MembershipApi } from "@/core/company/api";
import {
    CandidateApi,
    type CreateCandidateRequestDto,
    type DeleteCandidateResultDto,
    type DeleteUserResultDto,
    type GetUserRequestDto,
    type RegisterUserRequestDto,
    type RegisterUserResultDto,
} from "@/core/identity/api";
import { NotificationApi, type SendNotificationDto } from "@/core/notifications/api";
import {
    type ConsumeInvitationResultDto,
    type InvitationResultDto,
    TenantApi,
    type TenantResultDto,
} from "@/core/tenant/api";

export class InvitationApiSpy {
    public validate = jest.fn<Promise<InvitationResultDto>, [string]>();
    public consume = jest.fn<Promise<ConsumeInvitationResultDto>, [string]>();
}

export class CandidateApiSpy extends CandidateApi {
    public create = jest.fn<Promise<RegisterUserResultDto>, [CreateCandidateRequestDto]>();
    public delete = jest.fn<Promise<DeleteCandidateResultDto>, [string]>();
    public validateEmailAvailability = jest.fn<Promise<void>, [string]>();
}

export class UserApiSpy {
    public create = jest.fn<Promise<RegisterUserResultDto>, [RegisterUserRequestDto]>();
    public validateUserById = jest.fn<Promise<void>, [string]>();
    public delete = jest.fn<Promise<DeleteUserResultDto>, [string]>();
    public getUserById = jest.fn<Promise<GetUserRequestDto>, [string]>();
    public list = jest.fn<Promise<GetUserRequestDto[]>, []>();
}

export class AuthorizationRoleApiSpy {
    public getRolesByTenantId = jest.fn();
    public validate = jest.fn<Promise<void>, [string]>();
    public validateForTenant = jest.fn<Promise<void>, [{ roleId: string; tenantId: string }]>();
    public getRoleById = jest.fn<Promise<{ id: string; code: string; scope: "PLATFORM" | "TENANT" }>, [string]>();
}

export class NotificationApiSpy extends NotificationApi {
    public send = jest.fn<Promise<string>, [SendNotificationDto]>();
    public countEmails = jest.fn<Promise<number>, [void]>();
}

export class TenantApiSpy extends TenantApi {
    public validate = jest.fn<Promise<void>, [string]>();
    public getById = jest.fn<Promise<TenantResultDto>, [string]>();
    public isPlatformTenant = jest.fn<Promise<boolean>, [string]>();
    public list = jest.fn<Promise<TenantResultDto[]>, []>();
}

export class MembershipApiSpy extends MembershipApi {
    public create = jest.fn<Promise<void>, [MembershipResultDto]>();
    public delete = jest.fn<Promise<void>, [RemoveMembershipResultDto]>();
    public getById = jest.fn<Promise<GetMembershipResultDto>, [string]>();
    public getActiveByUserAndCompany = jest.fn<
        Promise<GetMembershipResultDto>,
        [FindActiveByUserAndCompanyResultDto]
    >();
}

export class PlanApiSpy extends PlanApi {
    public getPlanLimits = jest.fn<Promise<GetPlanLimitsResponseDto>, [string]>();
    public get = jest.fn<Promise<GetTenantPlanResponseDto>, [string]>();
}

export class TenantSubscriptionApiSpy extends TenantSubscriptionApi {
    public create = jest.fn<Promise<string>, [CreateTenantSubscriptionResultDto]>();
    public delete = jest.fn<Promise<void>, [string]>();
    public getActive = jest.fn<Promise<GetActiveTenantSubscriptionResponseDto>, [string]>();
    public get = jest.fn<Promise<GetTenantPlanResponseDto>, [string]>();
}
