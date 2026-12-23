import { type Candidate, type OrganizationUser } from "../../domain/entities";
import { CandidateRepository, OrganizationUserRepository } from "../../domain/interfaces";
import { type Email } from "../../domain/value-objects";

export class OrganizationUserRepositorySpy extends OrganizationUserRepository {
    public create = jest.fn<Promise<void>, [OrganizationUser]>();
    public update = jest.fn<Promise<void>, [OrganizationUser]>();
    public get = jest.fn<Promise<OrganizationUser | null>, [string]>();
    public list = jest.fn<Promise<OrganizationUser[]>, []>();
    public existsByEmail = jest.fn<Promise<boolean>, [Email]>();
    public delete = jest.fn<Promise<void>, [string]>();
}

export class CandidateRepositorySpy extends CandidateRepository {
    public create = jest.fn<Promise<Candidate>, [Candidate]>();
    public update = jest.fn<Promise<void>, [Candidate]>();
    public get = jest.fn<Promise<Candidate | null>, [string]>();
    public getByEmail = jest.fn<Promise<Candidate | null>, [Email]>();
    public softDelete = jest.fn<Promise<void>, [string]>();
    public delete = jest.fn<Promise<void>, [string]>();
}
