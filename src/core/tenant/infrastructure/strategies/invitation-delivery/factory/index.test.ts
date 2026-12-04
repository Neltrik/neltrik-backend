import { UnsupportedDeliveryMechanismError } from "../../../../domain/errors/invitation";
import type { InvitationDeliveryStrategy } from "../../../../domain/interfaces";
import { MagicLinkGeneratorService } from "../magic-link-generator.service";
import { ManualStrategy } from "../manual";
import { InvitationDeliveryStrategyFactoryImpl } from "./index";

describe("InvitationDeliveryStrategyFactoryImpl", () => {
    const makeSut = () => {
        const magicLinkGenerator = new MagicLinkGeneratorService();
        const manualStrategy = new ManualStrategy(magicLinkGenerator);
        const factory = new InvitationDeliveryStrategyFactoryImpl(manualStrategy);
        return { factory, manualStrategy };
    };

    it("should return the manual strategy for manual mechanism", () => {
        const { factory, manualStrategy } = makeSut();
        const result = factory.create("manual");
        expect(result).toBe(manualStrategy);
    });

    it("should throw UnsupportedDeliveryMechanismError for unsupported mechanism", () => {
        const { factory } = makeSut();
        expect(() => factory.create("email")).toThrow(UnsupportedDeliveryMechanismError);
    });

    it("should throw UnsupportedDeliveryMechanismError for empty mechanism", () => {
        const { factory } = makeSut();
        expect(() => factory.create("")).toThrow(UnsupportedDeliveryMechanismError);
    });

    it("should return the same strategy on multiple calls", () => {
        const { factory, manualStrategy } = makeSut();
        expect(factory.create("manual")).toBe(manualStrategy);
        expect(factory.create("manual")).toBe(manualStrategy);
    });

    it("should return an InvitationDeliveryStrategy instance", () => {
        const { factory } = makeSut();
        const result: InvitationDeliveryStrategy = factory.create("manual");
        expect(result).toBeDefined();
    });
});
