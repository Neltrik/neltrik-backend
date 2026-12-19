import { CandidateAlreadyDeletedError, InvalidNameError } from "../../errors";
import type { CandidateProps } from "../../types";
import { Email } from "../../value-objects/email";
import { Phone } from "../../value-objects/phone";
import { Candidate } from "./index";

const createProps = (): Omit<CandidateProps, "deletedAt"> => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return {
        id: "candidate-id",
        name: "Omar Vargas",
        email: Email.create("omar@gmail.com"),
        phone: Phone.create("+573001234567"),
        cvFileId: "cv-file-id",
        createdAt,
        updatedAt: createdAt,
        version: 0,
    };
};

const restoreProps = (): CandidateProps => ({ ...createProps(), deletedAt: new Date("2025-02-01T00:00:00.000Z") });

describe("Candidate", () => {
    describe("create", () => {
        it("should create a candidate with deletedAt null", () => {
            const candidate = Candidate.create(createProps());
            expect(candidate.deletedAt).toBeNull();
            expect(candidate.isDeleted).toBe(false);
            expect(candidate.version).toBe(0);
        });

        it("should throw InvalidNameError when name is empty", () => {
            const props = createProps();
            props.name = "";
            expect(() => Candidate.create(props)).toThrow(InvalidNameError);
        });

        it("should throw InvalidNameError when name contains only spaces", () => {
            const props = createProps();
            props.name = "   ";
            expect(() => Candidate.create(props)).toThrow(InvalidNameError);
        });
    });

    describe("restore", () => {
        it("should restore a candidate preserving its deletedAt", () => {
            const props = restoreProps();
            const candidate = Candidate.restore(props);
            expect(candidate.deletedAt).toEqual(props.deletedAt);
            expect(candidate.isDeleted).toBe(true);
        });

        it("should restore a candidate with deletedAt null", () => {
            const props = { ...createProps(), deletedAt: null };
            const candidate = Candidate.restore(props);
            expect(candidate.deletedAt).toBeNull();
            expect(candidate.isDeleted).toBe(false);
        });

        it("should throw InvalidNameError when restoring a candidate with an empty name", () => {
            const props = restoreProps();
            props.name = "";
            expect(() => Candidate.restore(props)).toThrow(InvalidNameError);
        });
    });

    describe("getters", () => {
        it("should expose all properties through getters", () => {
            const props = createProps();
            const candidate = Candidate.create(props);
            expect(candidate.id).toBe(props.id);
            expect(candidate.name).toBe(props.name);
            expect(candidate.email).toEqual(props.email);
            expect(candidate.phone).toEqual(props.phone);
            expect(candidate.cvFileId).toBe(props.cvFileId);
            expect(candidate.createdAt).toEqual(props.createdAt);
            expect(candidate.updatedAt).toEqual(props.updatedAt);
            expect(candidate.deletedAt).toBeNull();
            expect(candidate.isDeleted).toBe(false);
            expect(candidate.version).toBe(props.version);
        });

        it("should expose the candidate version", () => {
            const props = { ...createProps(), version: 5 };
            const candidate = Candidate.restore({ ...props, deletedAt: null });
            expect(candidate.version).toBe(5);
        });
    });

    describe("update", () => {
        it("should update the candidate name", () => {
            const candidate = Candidate.create(createProps());
            candidate.update({ name: "John Doe" });
            expect(candidate.name).toBe("John Doe");
        });

        it("should throw InvalidNameError when updating name with an empty value", () => {
            const candidate = Candidate.create(createProps());
            expect(() => candidate.update({ name: "" })).toThrow(InvalidNameError);
        });

        it("should throw InvalidNameError when updating name with only spaces", () => {
            const candidate = Candidate.create(createProps());
            expect(() => candidate.update({ name: "   " })).toThrow(InvalidNameError);
        });

        it("should update the candidate phone", () => {
            const candidate = Candidate.create(createProps());
            const newPhone = Phone.create("+573101234567");
            candidate.update({ phone: "+573101234567" });
            expect(candidate.phone).toEqual(newPhone);
        });

        it("should update the candidate phone to null", () => {
            const candidate = Candidate.create(createProps());
            candidate.update({ phone: null });
            expect(candidate.phone).toBeNull();
        });

        it("should update the candidate CV file ID", () => {
            const candidate = Candidate.create(createProps());
            candidate.update({ cvFileId: "new-cv-file-id" });
            expect(candidate.cvFileId).toBe("new-cv-file-id");
        });

        it("should update the candidate CV file ID to null", () => {
            const candidate = Candidate.create(createProps());
            candidate.update({ cvFileId: null });
            expect(candidate.cvFileId).toBeNull();
        });

        it("should update the updatedAt property", () => {
            const candidate = Candidate.create(createProps());
            const previousUpdatedAt = candidate.updatedAt;
            candidate.update({ name: "John Doe" });
            expect(candidate.updatedAt).toBeInstanceOf(Date);
            expect(candidate.updatedAt.getTime()).toBeGreaterThanOrEqual(previousUpdatedAt.getTime());
        });

        it("should update multiple candidate properties at once", () => {
            const candidate = Candidate.create(createProps());
            const newPhone = Phone.create("+573101234567");
            candidate.update({ name: "John Doe", phone: "+573101234567", cvFileId: "new-cv-file-id" });
            expect(candidate.name).toBe("John Doe");
            expect(candidate.phone).toEqual(newPhone);
            expect(candidate.cvFileId).toBe("new-cv-file-id");
        });

        it("should preserve candidate properties when updating", () => {
            const props = createProps();
            const candidate = Candidate.create(props);
            candidate.update({ name: "John Doe" });
            expect(candidate.id).toBe(props.id);
            expect(candidate.name).toBe("John Doe");
            expect(candidate.email).toEqual(props.email);
            expect(candidate.phone).toEqual(props.phone);
            expect(candidate.cvFileId).toBe(props.cvFileId);
            expect(candidate.createdAt).toEqual(props.createdAt);
            expect(candidate.deletedAt).toBeNull();
            expect(candidate.isDeleted).toBe(false);
        });

        it("should allow updating without providing any properties", () => {
            const candidate = Candidate.create(createProps());
            candidate.update({});
            expect(candidate.name).toBe("Omar Vargas");
            expect(candidate.updatedAt).toBeInstanceOf(Date);
        });

        it("should throw CandidateAlreadyDeletedError when updating an already deleted candidate", () => {
            const candidate = Candidate.restore(restoreProps());
            expect(() => candidate.update({ name: "John Doe" })).toThrow(CandidateAlreadyDeletedError);
        });

        it("should throw CandidateAlreadyDeletedError when updating the phone of an already deleted candidate", () => {
            const candidate = Candidate.restore(restoreProps());
            expect(() => candidate.update({ phone: "+573101234567" })).toThrow(CandidateAlreadyDeletedError);
        });

        it("should throw CandidateAlreadyDeletedError when updating the CV of an already deleted candidate", () => {
            const candidate = Candidate.restore(restoreProps());
            expect(() => candidate.update({ cvFileId: "new-cv-file-id" })).toThrow(CandidateAlreadyDeletedError);
        });
    });

    describe("softDelete", () => {
        it("should soft delete a candidate", () => {
            const candidate = Candidate.create(createProps());
            candidate.softDelete();
            expect(candidate.deletedAt).toBeInstanceOf(Date);
            expect(candidate.updatedAt).toBeInstanceOf(Date);
            expect(candidate.isDeleted).toBe(true);
        });

        it("should throw CandidateAlreadyDeletedError when deleting an already deleted candidate", () => {
            const candidate = Candidate.restore(restoreProps());
            expect(() => candidate.softDelete()).toThrow(CandidateAlreadyDeletedError);
        });

        it("should preserve candidate properties after soft deleting", () => {
            const props = createProps();
            const candidate = Candidate.create(props);
            candidate.softDelete();
            expect(candidate.id).toBe(props.id);
            expect(candidate.name).toBe(props.name);
            expect(candidate.email).toEqual(props.email);
            expect(candidate.phone).toEqual(props.phone);
            expect(candidate.cvFileId).toBe(props.cvFileId);
            expect(candidate.createdAt).toEqual(props.createdAt);
            expect(candidate.version).toBe(props.version);
            expect(candidate.isDeleted).toBe(true);
        });
    });
});
