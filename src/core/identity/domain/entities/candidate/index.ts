import { CandidateAlreadyDeletedError, InvalidNameError } from "../../errors";
import type { CandidateProps } from "../../types";
import type { Email } from "../../value-objects/email";
import type { Phone } from "../../value-objects/phone";

export class Candidate {
    private readonly props: CandidateProps;

    private constructor(props: CandidateProps) {
        this.ensureNameIsNotEmpty(props.name);
        this.props = props;
    }

    public static create(props: Omit<CandidateProps, "deletedAt" | "version">): Candidate {
        return new Candidate({ ...props, deletedAt: null, version: 0 });
    }

    public static restore(props: CandidateProps): Candidate {
        return new Candidate(props);
    }

    public update(data: { name?: string; phone?: Phone | null; cvFileId?: string | null }): void {
        this.ensureCanBeUpdated();
        if (data.name !== undefined) {
            this.ensureNameIsNotEmpty(data.name);
            this.props.name = data.name;
        }
        if (data.phone !== undefined) {
            this.props.phone = data.phone;
        }
        if (data.cvFileId !== undefined) {
            this.props.cvFileId = data.cvFileId;
        }
        this.props.updatedAt = new Date();
    }

    public softDelete(): void {
        this.ensureCanBeDeleted();
        this.props.deletedAt = new Date();
        this.props.updatedAt = new Date();
    }

    private ensureNameIsNotEmpty(name: string): void {
        if (name.trim() === "") {
            throw new InvalidNameError();
        }
    }

    private ensureCanBeUpdated(): void {
        if (this.props.deletedAt !== null) {
            throw new CandidateAlreadyDeletedError();
        }
    }

    private ensureCanBeDeleted(): void {
        if (this.props.deletedAt !== null) {
            throw new CandidateAlreadyDeletedError();
        }
    }

    public get id(): string {
        return this.props.id;
    }

    public get name(): string {
        return this.props.name;
    }

    public get email(): Email {
        return this.props.email;
    }

    public get phone(): Phone | null {
        return this.props.phone;
    }

    public get cvFileId(): string | null {
        return this.props.cvFileId;
    }

    public get createdAt(): Date {
        return this.props.createdAt;
    }

    public get updatedAt(): Date {
        return this.props.updatedAt;
    }

    public get deletedAt(): Date | null {
        return this.props.deletedAt;
    }

    public get isDeleted(): boolean {
        return this.props.deletedAt !== null;
    }

    public get version(): number {
        return this.props.version;
    }
}
