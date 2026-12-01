import type { RemoveMembershipResultDto } from "@/core/company/api";
import {
    type FindActiveByUserAndCompanyResultDto,
    type GetMembershipResultDto,
    MembershipApi,
    type MembershipResultDto,
} from "@/core/company/api";
import { TenantApi, type TenantResultDto } from "@/core/tenant/api";

export class AuthorizationRoleApiSpy {
    public getRolesByTenantId = jest.fn();
    public validate = jest.fn<Promise<void>, [string]>();
    public validateForTenant = jest.fn<Promise<void>, [{ roleId: string; tenantId: string }]>();
    public getRoleById = jest.fn<Promise<{ id: string; code: string; scope: "PLATFORM" | "TENANT" }>, [string]>();
}

export class TenantApiSpy extends TenantApi {
    public validate = jest.fn<Promise<void>, [string]>();
    public getById = jest.fn<Promise<TenantResultDto>, [string]>();
    public isPlatformTenant = jest.fn<Promise<boolean>, [string]>();
    public list = jest.fn<Promise<TenantResultDto[]>, [void]>();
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
