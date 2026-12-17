import { Injectable } from "@nestjs/common";

import {
    DeleteOrganizationUserOhsUseCase,
    GetOrganizationUserByIdOhsUseCase,
    ListOrganizationUserOhsUseCase,
    RegisterOrganizationUserOhsUseCase,
} from "../../application/use-cases-ohs";
import { UserApi } from "./contract";
import type {
    DeleteUserResultDto,
    GetUserRequestDto,
    RegisterUserRequestDto,
    RegisterUserResultDto,
} from "./result.dto";

@Injectable()
export class UserApiImpl extends UserApi {
    constructor(
        private readonly deleteOrganizationUserOhsUseCase: DeleteOrganizationUserOhsUseCase,
        private readonly getOrganizationUserByIdOhsUseCase: GetOrganizationUserByIdOhsUseCase,
        private readonly listOrganizationUserOhsUseCase: ListOrganizationUserOhsUseCase,
        private readonly registerOrganizationUserOhsUseCase: RegisterOrganizationUserOhsUseCase,
    ) {
        super();
    }

    public async create(input: RegisterUserRequestDto): Promise<RegisterUserResultDto> {
        const user = await this.registerOrganizationUserOhsUseCase.execute(input);
        return { id: user.id };
    }

    public async validateUserById(userId: string): Promise<void> {
        await this.getOrganizationUserByIdOhsUseCase.execute(userId);
    }

    public async delete(userId: string): Promise<DeleteUserResultDto> {
        return await this.deleteOrganizationUserOhsUseCase.execute(userId);
    }

    public async getUserById(userId: string): Promise<GetUserRequestDto> {
        const user = await this.getOrganizationUserByIdOhsUseCase.execute(userId);
        return { ...user, email: user.email.value };
    }

    public async list(): Promise<GetUserRequestDto[]> {
        return await this.listOrganizationUserOhsUseCase.execute();
    }
}
