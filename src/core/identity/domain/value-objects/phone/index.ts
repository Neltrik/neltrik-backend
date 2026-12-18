import { InvalidPhoneError } from "../../errors";
import { COUNTRY_CODES } from "./country-codes";

export class Phone {
    private constructor(private readonly phone: string) {}

    public static create(value: string): Phone {
        const normalizedValue = Phone.normalize(value);
        Phone.ensureIsValid(normalizedValue);
        return new Phone(normalizedValue);
    }

    private static normalize(value: string): string {
        return value.replace(/[\s-]/g, "");
    }

    private static ensureIsValid(value: string): void {
        const countryCode = COUNTRY_CODES.find((c) => value.startsWith(c.code));
        if (!countryCode) {
            throw new InvalidPhoneError();
        }
        const nationalNumber = value.slice(countryCode.code.length);
        if (nationalNumber.length < countryCode.minLength || nationalNumber.length > countryCode.maxLength) {
            throw new InvalidPhoneError();
        }
        if (!/^\d+$/.test(nationalNumber)) {
            throw new InvalidPhoneError();
        }
    }

    public get value(): string {
        return this.phone;
    }

    public get countryCode(): string {
        const country = COUNTRY_CODES.find((c) => this.phone.startsWith(c.code));
        return country?.code ?? "";
    }

    public get nationalNumber(): string {
        return this.phone.slice(this.countryCode.length);
    }

    public equals(other: Phone): boolean {
        return this.phone === other.phone;
    }
}
