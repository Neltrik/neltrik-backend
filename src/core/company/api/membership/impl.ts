import { Injectable } from "@nestjs/common";

import {
    CreateMembershipOhsUseCase,
    FindActiveByUserAndCompanyOhsUseCase,
    GetMembershipOhsUseCase,
    RemoveMembershipOhsUseCase,
} from "../../application/use-cases-ohs";
import { MembershipApi } from "./contract";
import type {
    FindActiveByUserAndCompanyResultDto,
    GetMembershipResultDto,
    MembershipResultDto,
    RemoveMembershipResultDto,
} from "./result.dto";

@Injectable()
export class MembershipApiImpl extends MembershipApi {
    constructor(
        private readonly createMembershipOhsUseCase: CreateMembershipOhsUseCase,
        private readonly findActiveByUserAndCompanyOhsUseCase: FindActiveByUserAndCompanyOhsUseCase,
        private readonly getMembershipOhsUseCase: GetMembershipOhsUseCase,
        private readonly removeMembershipOhsUseCase: RemoveMembershipOhsUseCase,
    ) {
        super();
    }

    public async create(input: MembershipResultDto): Promise<void> {
        await this.createMembershipOhsUseCase.execute(input);
    }

    public async delete(input: RemoveMembershipResultDto): Promise<void> {
        await this.removeMembershipOhsUseCase.execute(input);
    }

    public async getById(id: string): Promise<GetMembershipResultDto> {
        const { membership } = await this.getMembershipOhsUseCase.execute(id);
        return MembershipApiImpl.toResultDto(membership);
    }

    public async getActiveByUserAndCompany(
        input: FindActiveByUserAndCompanyResultDto,
    ): Promise<GetMembershipResultDto> {
        const { membership } = await this.findActiveByUserAndCompanyOhsUseCase.execute(input);
        return MembershipApiImpl.toResultDto(membership);
    }

    private static toResultDto(membership: GetMembershipResultDto): GetMembershipResultDto {
        return {
            companyId: membership.companyId,
            createdAt: membership.createdAt,
            expiresAt: membership.expiresAt,
            id: membership.id,
            roleId: membership.roleId,
            status: membership.status,
            tenantId: membership.tenantId,
            updatedAt: membership.updatedAt,
            userId: membership.userId,
        };
    }
}
