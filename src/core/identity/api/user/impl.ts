import { Injectable } from "@nestjs/common";

import {
    DeleteUserOhsUseCase,
    GetUserByIdOhsUseCase,
    ListUsersOhsUseCase,
    RegisterUserOhsUseCase,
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
        private readonly deleteUserOhsUseCase: DeleteUserOhsUseCase,
        private readonly getUserByIdOhsUseCase: GetUserByIdOhsUseCase,
        private readonly listUsersOhsUseCase: ListUsersOhsUseCase,
        private readonly registerUserOhsUseCase: RegisterUserOhsUseCase,
    ) {
        super();
    }

    public async create(input: RegisterUserRequestDto): Promise<RegisterUserResultDto> {
        const user = await this.registerUserOhsUseCase.execute(input);
        return { id: user.id };
    }

    public async validateUserById(userId: string): Promise<void> {
        await this.getUserByIdOhsUseCase.execute(userId);
    }

    public async delete(userId: string): Promise<DeleteUserResultDto> {
        return await this.deleteUserOhsUseCase.execute(userId);
    }

    public async getUserById(userId: string): Promise<GetUserRequestDto> {
        const user = await this.getUserByIdOhsUseCase.execute(userId);
        return { ...user, email: user.email.value };
    }

    public async list(): Promise<GetUserRequestDto[]> {
        return await this.listUsersOhsUseCase.execute();
    }
}
