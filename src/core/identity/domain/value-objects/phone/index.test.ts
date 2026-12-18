import { InvalidPhoneError } from "../../errors";
import { Phone } from "./index";

describe("Phone", () => {
    it("should create a valid phone number", () => {
        const phone = Phone.create("+573001234567");
        expect(phone.value).toBe("+573001234567");
    });

    it("should normalize phone by removing spaces", () => {
        const phone = Phone.create("+57 300 123 4567");
        expect(phone.value).toBe("+573001234567");
    });

    it("should normalize phone by removing hyphens", () => {
        const phone = Phone.create("+57-300-123-4567");
        expect(phone.value).toBe("+573001234567");
    });

    it("should normalize phone by removing spaces and hyphens", () => {
        const phone = Phone.create("+57 300-123 4567");
        expect(phone.value).toBe("+573001234567");
    });

    it("should throw InvalidPhoneError when phone is empty", () => {
        expect(() => Phone.create("")).toThrow(InvalidPhoneError);
    });

    it("should throw InvalidPhoneError when country code is not supported", () => {
        expect(() => Phone.create("+999123456789")).toThrow(InvalidPhoneError);
    });

    it("should throw InvalidPhoneError when phone has an invalid country code", () => {
        expect(() => Phone.create("3001234567")).toThrow(InvalidPhoneError);
    });

    it("should throw InvalidPhoneError when national number is shorter than minimum length", () => {
        expect(() => Phone.create("+57300")).toThrow(InvalidPhoneError);
    });

    it("should throw InvalidPhoneError when national number is longer than maximum length", () => {
        expect(() => Phone.create("+573001234567999")).toThrow(InvalidPhoneError);
    });

    it("should throw InvalidPhoneError when national number contains letters", () => {
        expect(() => Phone.create("+57300ABC4567")).toThrow(InvalidPhoneError);
    });

    it("should throw InvalidPhoneError when national number contains special characters", () => {
        expect(() => Phone.create("+57300.123.4567")).toThrow(InvalidPhoneError);
    });

    it("should return the correct country code", () => {
        const phone = Phone.create("+573001234567");
        expect(phone.countryCode).toBe("+57");
    });

    it("should return the correct national number", () => {
        const phone = Phone.create("+573001234567");
        expect(phone.nationalNumber).toBe("3001234567");
    });

    it("should return true when comparing equal phone numbers", () => {
        const phone1 = Phone.create("+57 300 123 4567");
        const phone2 = Phone.create("+573001234567");
        expect(phone1.equals(phone2)).toBe(true);
    });

    it("should return false when comparing different phone numbers", () => {
        const phone1 = Phone.create("+573001234567");
        const phone2 = Phone.create("+573101234567");
        expect(phone1.equals(phone2)).toBe(false);
    });

    it("should return an empty string when country code is not found", () => {
        const phone = Phone.create("+573001234567");
        (phone as unknown as { phone: string }).phone = "+581234567890";
        expect(phone.countryCode).toBe("");
    });
});
