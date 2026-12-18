import { Injectable } from "@nestjs/common";

import { PrismaService } from "@/prisma/index";

import { Candidate } from "../../../domain/entities";
import { CandidateRepository } from "../../../domain/interfaces";
import { Email } from "../../../domain/value-objects";
import { CandidateMapper } from "../../mappers";

@Injectable()
export class PrismaCandidateRepository extends CandidateRepository {
    constructor(private readonly prisma: PrismaService) {
        super();
    }

    public async create(candidate: Candidate): Promise<void> {
        await this.prisma.candidate.create({
            data: CandidateMapper.toPersistence(candidate),
        });
    }

    public async update(candidate: Candidate): Promise<void> {
        await this.prisma.candidate.update({
            where: { id: candidate.id },
            data: CandidateMapper.toPersistence(candidate),
        });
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

    public async existsByEmail(email: Email): Promise<boolean> {
        const candidate = await this.prisma.candidate.findUnique({
            where: { email: email.value },
            select: { id: true },
        });
        return candidate !== null;
    }

    public async softDelete(candidateId: string): Promise<void> {
        await this.prisma.candidate.update({
            where: { id: candidateId },
            data: { deletedAt: new Date() },
        });
    }
}
