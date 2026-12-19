import type { Candidate as PrismaCandidate } from "@prisma/client";

import { Candidate } from "../../../domain/entities";
import { Email } from "../../../domain/value-objects/email";
import { Phone } from "../../../domain/value-objects/phone";
import { CandidateMapper } from "./index";

const createProps = () => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return {
        id: "candidate-id",
        name: "Omar Vargas",
        email: Email.create("omar@gmail.com"),
        phone: Phone.create("+573001234567"),
        cvFileId: "cv-file-id",
        version: 1,
        createdAt,
        updatedAt: createdAt,
        deletedAt: null,
    };
};

describe("CandidateMapper", () => {
    it("should map a domain candidate to persistence", () => {
        const candidate = Candidate.restore(createProps());
        const persistence = CandidateMapper.toPersistence(candidate);
        expect(persistence).toEqual({
            id: candidate.id,
            name: candidate.name,
            email: candidate.email.value,
            phone: candidate.phone?.value ?? null,
            cvFileId: candidate.cvFileId,
            version: candidate.version,
            createdAt: candidate.createdAt,
            updatedAt: candidate.updatedAt,
            deletedAt: candidate.deletedAt,
        });
    });

    it("should map a persistence candidate to domain", () => {
        const props = createProps();
        const persistence: PrismaCandidate = { ...props, email: props.email.value, phone: props.phone.value };
        const candidate = CandidateMapper.toDomain(persistence);
        expect(candidate).toBeInstanceOf(Candidate);
        expect(candidate.id).toBe(persistence.id);
        expect(candidate.name).toBe(persistence.name);
        expect(candidate.email.value).toBe(persistence.email);
        expect(candidate.phone?.value).toBe(persistence.phone);
        expect(candidate.cvFileId).toBe(persistence.cvFileId);
        expect(candidate.version).toBe(persistence.version);
        expect(candidate.createdAt).toEqual(persistence.createdAt);
        expect(candidate.updatedAt).toEqual(persistence.updatedAt);
        expect(candidate.deletedAt).toBeNull();
    });

    it("should map a null phone to domain", () => {
        const props = createProps();
        const persistence: PrismaCandidate = { ...props, email: props.email.value, phone: null };
        const candidate = CandidateMapper.toDomain(persistence);
        expect(candidate.phone).toBeNull();
    });

    it("should map a null phone to persistence", () => {
        const props = createProps();
        props.phone = null as unknown as typeof props.phone;
        const candidate = Candidate.restore(props);
        const persistence = CandidateMapper.toPersistence(candidate);
        expect(persistence.phone).toBeNull();
    });

    it("should preserve cvFileId when mapping to domain", () => {
        const props = createProps();
        const persistence: PrismaCandidate = {
            ...props,
            email: props.email.value,
            phone: props.phone.value,
            cvFileId: "new-cv-file-id",
        };
        const candidate = CandidateMapper.toDomain(persistence);
        expect(candidate.cvFileId).toBe("new-cv-file-id");
    });

    it("should preserve null cvFileId when mapping to domain", () => {
        const props = createProps();
        const persistence: PrismaCandidate = {
            ...props,
            email: props.email.value,
            phone: props.phone.value,
            cvFileId: null,
        };
        const candidate = CandidateMapper.toDomain(persistence);
        expect(candidate.cvFileId).toBeNull();
    });

    it("should preserve version when mapping to domain", () => {
        const props = createProps();
        const persistence: PrismaCandidate = {
            ...props,
            email: props.email.value,
            phone: props.phone.value,
            version: 5,
        };
        const candidate = CandidateMapper.toDomain(persistence);
        expect(candidate.version).toBe(5);
    });

    it("should preserve deletedAt when mapping to domain", () => {
        const deletedAt = new Date("2025-02-01T00:00:00.000Z");
        const props = createProps();
        const persistence: PrismaCandidate = {
            ...props,
            email: props.email.value,
            phone: props.phone.value,
            deletedAt,
        };
        const candidate = CandidateMapper.toDomain(persistence);
        expect(candidate.deletedAt).toEqual(deletedAt);
        expect(candidate.isDeleted).toBe(true);
    });

    it("should preserve all properties when mapping from domain to persistence and back", () => {
        const candidate = Candidate.restore(createProps());
        const persistence = CandidateMapper.toPersistence(candidate);
        const restoredCandidate = CandidateMapper.toDomain(persistence);
        expect(restoredCandidate.id).toBe(candidate.id);
        expect(restoredCandidate.name).toBe(candidate.name);
        expect(restoredCandidate.email.value).toBe(candidate.email.value);
        expect(restoredCandidate.phone?.value).toBe(candidate.phone?.value);
        expect(restoredCandidate.cvFileId).toBe(candidate.cvFileId);
        expect(restoredCandidate.version).toBe(candidate.version);
        expect(restoredCandidate.createdAt).toEqual(candidate.createdAt);
        expect(restoredCandidate.updatedAt).toEqual(candidate.updatedAt);
        expect(restoredCandidate.deletedAt).toEqual(candidate.deletedAt);
    });

    it("should preserve null values when mapping from domain to persistence and back", () => {
        const props = createProps();
        props.phone = null as unknown as typeof props.phone;
        const candidate = Candidate.restore(props);
        const persistence = CandidateMapper.toPersistence(candidate);
        const restoredCandidate = CandidateMapper.toDomain(persistence);
        expect(persistence.phone).toBeNull();
        expect(restoredCandidate.phone).toBeNull();
    });

    it("should preserve version when mapping from domain to persistence", () => {
        const props = createProps();
        props.version = 3;
        const candidate = Candidate.restore(props);
        const persistence = CandidateMapper.toPersistence(candidate);
        expect(persistence.version).toBe(3);
    });
});
