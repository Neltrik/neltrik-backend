import { Injectable } from "@nestjs/common";

import { createOrGet, PrismaService } from "@/prisma/index";
import { OptimisticLockError } from "@/shared/errors";

import { Candidate } from "../../../domain/entities";
import { CandidateRepository } from "../../../domain/interfaces";
import { Email } from "../../../domain/value-objects";
import { CandidateMapper } from "../../mappers";

@Injectable()
export class PrismaCandidateRepository extends CandidateRepository {
    constructor(private readonly prisma: PrismaService) {
        super();
    }

    public async create(candidate: Candidate): Promise<Candidate> {
        return createOrGet(
            () => this.prisma.candidate.create({ data: CandidateMapper.toPersistence(candidate) }),
            () => this.getByEmail(candidate.email),
            (persistence) => CandidateMapper.toDomain(persistence),
        );
    }

    public async update(candidate: Candidate): Promise<void> {
        const result = await this.prisma.candidate.updateMany({
            where: { id: candidate.id, version: candidate.version },
            data: { ...CandidateMapper.toPersistence(candidate), version: candidate.version + 1 },
        });
        if (result.count === 0) {
            throw new OptimisticLockError();
        }
    }

    public async get(id: string): Promise<Candidate | null> {
        const candidate = await this.prisma.candidate.findUnique({ where: { id } });
        if (!candidate) {
            return null;
        }
        return CandidateMapper.toDomain(candidate);
    }

    public async getByEmail(email: Email): Promise<Candidate | null> {
        const candidate = await this.prisma.candidate.findUnique({
            where: { email: email.value },
        });
        if (!candidate) {
            return null;
        }
        return CandidateMapper.toDomain(candidate);
    }

    public async softDelete(candidateId: string): Promise<void> {
        await this.prisma.candidate.update({
            where: { id: candidateId },
            data: { deletedAt: new Date() },
        });
    }

    public async delete(id: string): Promise<void> {
        await this.prisma.tenantClient.candidate.delete({ where: { id } });
    }
}
