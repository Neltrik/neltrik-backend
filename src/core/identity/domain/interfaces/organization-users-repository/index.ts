import { type OrganizationUser } from "../../entities";
import { type Email } from "../../value-objects";

export abstract class OrganizationUserRepository {
    abstract create(organizationUser: OrganizationUser): Promise<void>;
    abstract update(organizationUser: OrganizationUser): Promise<void>;
    abstract get(id: string): Promise<OrganizationUser | null>;
    abstract list(): Promise<OrganizationUser[]>;
    abstract existsByEmail(email: Email): Promise<boolean>;
    abstract delete(organizationUserId: string): Promise<void>;
}
