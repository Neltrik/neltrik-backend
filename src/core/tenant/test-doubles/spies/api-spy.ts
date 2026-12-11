import {
    type CreateTenantSubscriptionResultDto,
    type GetActiveTenantSubscriptionResponseDto,
    TenantSubscriptionApi,
} from "@/core/billing/api";
import type { RemoveMembershipResultDto } from "@/core/company/api";
import {
    CompanyApi,
    type CreateCompanyResponseDto,
    type CreateCompanyResultDto,
    type FindActiveByUserAndCompanyResultDto,
    type GetMembershipResultDto,
    MembershipApi,
    type MembershipResultDto,
} from "@/core/company/api";
import type {
    DeleteUserResultDto,
    GetUserRequestDto,
    RegisterUserRequestDto,
    RegisterUserResultDto,
} from "@/core/identity/api";

export class AuthorizationRoleApiSpy {
    public getRolesByTenantId = jest.fn();
    public validate = jest.fn<Promise<void>, [string]>();
    public validateForTenant = jest.fn<Promise<void>, [{ roleId: string; tenantId: string }]>();
    public getRoleById = jest.fn<Promise<{ id: string; code: string; scope: "PLATFORM" | "TENANT" }>, [string]>();
}

export class UserApiSpy {
    public create = jest.fn<Promise<RegisterUserResultDto>, [RegisterUserRequestDto]>();
    public validateUserById = jest.fn<Promise<void>, [string]>();
    public delete = jest.fn<Promise<DeleteUserResultDto>, [string]>();
    public getUserById = jest.fn<Promise<GetUserRequestDto>, [string]>();
    public list = jest.fn<Promise<GetUserRequestDto[]>, []>();
}

export class CompanyApiSpy extends CompanyApi {
    public create = jest.fn<Promise<CreateCompanyResponseDto>, [CreateCompanyResultDto]>();
    public delete = jest.fn<Promise<void>, [string]>();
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

export class TenantSubscriptionApiSpy extends TenantSubscriptionApi {
    public create = jest.fn<Promise<string>, [CreateTenantSubscriptionResultDto]>();
    public delete = jest.fn<Promise<void>, [string]>();
    public getActive = jest.fn<Promise<GetActiveTenantSubscriptionResponseDto>, [string]>();
    // public getActiveByUserAndCompany = jest.fn<
    //     Promise<GetMembershipResultDto>,
    //     [FindActiveByUserAndCompanyResultDto]
    // >();

    // public abstract getActive(id: string): Promise<GetActiveTenantSubscriptionResponseDto>;
}
