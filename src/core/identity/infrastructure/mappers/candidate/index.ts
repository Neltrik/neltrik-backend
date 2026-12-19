import type { Candidate as PrismaCandidate } from "@prisma/client";

import { Candidate } from "../../../domain/entities";
import { Email } from "../../../domain/value-objects";
import { Phone } from "../../../domain/value-objects";

export class CandidateMapper {
    public static toPersistence(candidate: Candidate) {
        return {
            id: candidate.id,
            name: candidate.name,
            email: candidate.email.value,
            phone: candidate.phone?.value ?? null,
            cvFileId: candidate.cvFileId,
            version: candidate.version,
            createdAt: candidate.createdAt,
            updatedAt: candidate.updatedAt,
            deletedAt: candidate.deletedAt,
        };
    }

    public static toDomain(candidate: PrismaCandidate): Candidate {
        return Candidate.restore({
            id: candidate.id,
            name: candidate.name,
            email: Email.create(candidate.email),
            phone: candidate.phone ? Phone.create(candidate.phone) : null,
            cvFileId: candidate.cvFileId,
            version: candidate.version,
            createdAt: candidate.createdAt,
            updatedAt: candidate.updatedAt,
            deletedAt: candidate.deletedAt,
        });
    }
}
