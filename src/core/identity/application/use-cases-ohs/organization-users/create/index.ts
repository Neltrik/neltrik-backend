import { Injectable } from "@nestjs/common";

import { IdGenerator } from "@/shared/id-generator";

import { OrganizationUser } from "../../../../domain/entities";
import { EmailAlreadyExistsError } from "../../../../domain/errors";
import { OrganizationUserRepository } from "../../../../domain/interfaces";
import { Email } from "../../../../domain/value-objects";
import { RegisterOrganizationUserOhsInput } from "./input";
import { RegisterUserOhsOutput } from "./output";

@Injectable()
export class RegisterOrganizationUserOhsUseCase {
    constructor(
        private readonly idGenerator: IdGenerator,
        private readonly userRepository: OrganizationUserRepository,
    ) {}

    public async execute(input: RegisterOrganizationUserOhsInput): Promise<RegisterUserOhsOutput> {
        const email = Email.create(input.email);
        const exists = await this.userRepository.existsByEmail(email);
        if (exists) {
            throw new EmailAlreadyExistsError();
        }
        const now = new Date();
        const user = OrganizationUser.create({
            id: this.idGenerator.generate(),
            firstName: input.firstName,
            lastName: input.lastName,
            email,
            tenantId: input.tenantId,
            createdAt: now,
            updatedAt: now,
            suspendedAt: null,
            isPlatformAdmin: false,
        });
        await this.userRepository.create(user);
        return { id: user.id };
    }
}

export type { RegisterOrganizationUserOhsInput };
