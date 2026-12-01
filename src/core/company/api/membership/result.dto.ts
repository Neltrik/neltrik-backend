export class MembershipResultDto {
    tenantId!: string;
    userId!: string;
    companyId!: string;
    roleId!: string;
}

export class RemoveMembershipResultDto {
    userId!: string;
    companyId!: string;
}

export class GetMembershipResultDto {
    id!: string;
    tenantId!: string;
    userId!: string;
    companyId!: string;
    roleId!: string;
    status!: string;
    createdAt!: Date;
    updatedAt!: Date;
    expiresAt!: Date | null;
}

export class FindActiveByUserAndCompanyResultDto {
    userId!: string;
    companyId!: string;
}
