import type {
    FindActiveByUserAndCompanyResultDto,
    GetMembershipResultDto,
    MembershipResultDto,
    RemoveMembershipResultDto,
} from "./result.dto";

export abstract class MembershipApi {
    public abstract create(input: MembershipResultDto): Promise<void>;
    public abstract delete(input: RemoveMembershipResultDto): Promise<void>;
    public abstract getById(id: string): Promise<GetMembershipResultDto>;
    public abstract getActiveByUserAndCompany(
        input: FindActiveByUserAndCompanyResultDto,
    ): Promise<GetMembershipResultDto>;
}
