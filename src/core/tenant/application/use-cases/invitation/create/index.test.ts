import { UnauthorizedError } from "@/shared/errors";
import type { IdGenerator } from "@/shared/id-generator";

import { Invitation, Tenant } from "../../../../domain/entities";
import { InvitationAlreadyExistsError, TenantNotFoundError } from "../../../../domain/errors";
import { ExpirationDate, Recipient, Token } from "../../../../domain/value-objects";
import { InvitationDeliveryStrategyFactoryImpl, ManualStrategy } from "../../../../infrastructure/strategies";
import { InvitationRepositorySpy, TenantRepositorySpy } from "../../../../test-doubles";
import { CreateInvitationUseCase } from "./index";
import type { CreateInvitationInput } from "./input";

const makeInput = (): CreateInvitationInput => ({
    tenantId: "tenant-id",
    companyId: "company-id",
    recipient: "user@example.com",
    mechanism: "manual",
    roleId: "",
});
const makeTenant = (): Tenant =>
    Tenant.create({
        id: "tenant-id",
        name: "Acme Corp",
        type: "CUSTOMER",
        slug: "acme-corp",
        createdAt: new Date(),
        suspendedAt: null,
        updatedAt: new Date(),
    });
const makeInvitation = (): Invitation => {
    const now = new Date();
    return Invitation.create({
        id: "invitation-id",
        tenantId: "tenant-id",
        companyId: "company-id",
        roleId: "company-id",
        recipient: Recipient.create("user@example.com"),
        token: Token.create("550e8400-e29b-41d4-a716-446655440000"),
        expirationDate: ExpirationDate.create(new Date(now.getTime() + 86_400_000)),
        mechanism: "manual",
        usedAt: null,
        revokedAt: null,
        createdAt: now,
        updatedAt: now,
    });
};

describe("CreateInvitationUseCase", () => {
    const makeSut = () => {
        const invitationRepository = new InvitationRepositorySpy();
        invitationRepository.create.mockResolvedValue(undefined);
        invitationRepository.findPendingByTenantAndRecipient.mockResolvedValue(null);
        const tenantRepository = new TenantRepositorySpy();
        tenantRepository.get.mockResolvedValue(makeTenant());
        const generateMagicLinkMock = jest.fn().mockReturnValue("https://example.com/invitation/token");
        const magicLinkGenerator = {
            generate: generateMagicLinkMock,
        };
        const manualStrategy = new ManualStrategy(magicLinkGenerator);
        const strategyFactory = new InvitationDeliveryStrategyFactoryImpl(manualStrategy);
        const generateMock = jest
            .fn()
            .mockReturnValueOnce("invitation-id")
            .mockReturnValueOnce("550e8400-e29b-41d4-a716-446655440000");
        const idGenerator = { generate: generateMock } satisfies IdGenerator;
        const useCase = new CreateInvitationUseCase(
            idGenerator,
            strategyFactory,
            invitationRepository,
            tenantRepository,
        );
        return { useCase, invitationRepository, tenantRepository, generateMock, generateMagicLinkMock };
    };

    it("should reject the operation when tenantId is not provided", async () => {
        const { useCase, invitationRepository, tenantRepository } = makeSut();
        await expect(useCase.execute({ ...makeInput(), tenantId: "" })).rejects.toThrow(UnauthorizedError);
        expect(tenantRepository.get).not.toHaveBeenCalled();
        expect(invitationRepository.findPendingByTenantAndRecipient).not.toHaveBeenCalled();
        expect(invitationRepository.create).not.toHaveBeenCalled();
    });

    it("should create an invitation successfully", async () => {
        const { useCase, invitationRepository, tenantRepository, generateMock, generateMagicLinkMock } = makeSut();
        const result = await useCase.execute(makeInput());
        expect(tenantRepository.get).toHaveBeenCalledWith("tenant-id");
        expect(generateMock).toHaveBeenCalledTimes(2);
        expect(invitationRepository.findPendingByTenantAndRecipient).toHaveBeenCalledWith(
            "tenant-id",
            "user@example.com",
        );
        expect(invitationRepository.create).toHaveBeenCalledTimes(1);
        const invitation = invitationRepository.create.mock.calls[0]?.[0];
        expect(invitation).toBeDefined();
        expect(invitation?.id).toBe("invitation-id");
        expect(invitation?.tenantId).toBe("tenant-id");
        expect(invitation?.companyId).toBe("company-id");
        expect(invitation?.roleId).toBe("company-id");
        expect(invitation?.recipient.value).toBe("user@example.com");
        expect(generateMagicLinkMock).toHaveBeenCalledWith("550e8400-e29b-41d4-a716-446655440000");
        expect(result).toEqual({ invitationId: "invitation-id", magicLink: "https://example.com/invitation/token" });
    });

    it("should throw when tenant does not exist", async () => {
        const { useCase, tenantRepository, invitationRepository } = makeSut();
        tenantRepository.get.mockResolvedValue(null);
        await expect(useCase.execute(makeInput())).rejects.toThrow(TenantNotFoundError);
        expect(tenantRepository.get).toHaveBeenCalledWith("tenant-id");
        expect(invitationRepository.findPendingByTenantAndRecipient).not.toHaveBeenCalled();
        expect(invitationRepository.create).not.toHaveBeenCalled();
    });

    it("should throw when a pending invitation already exists", async () => {
        const { useCase, invitationRepository } = makeSut();
        invitationRepository.findPendingByTenantAndRecipient.mockResolvedValue(makeInvitation());
        await expect(useCase.execute(makeInput())).rejects.toThrow(InvitationAlreadyExistsError);
        expect(invitationRepository.findPendingByTenantAndRecipient).toHaveBeenCalledWith(
            "tenant-id",
            "user@example.com",
        );
        expect(invitationRepository.create).not.toHaveBeenCalled();
    });

    it("should propagate repository errors", async () => {
        const { useCase, tenantRepository, invitationRepository } = makeSut();
        tenantRepository.get.mockRejectedValue(new Error("Database error"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Database error");
        expect(invitationRepository.create).not.toHaveBeenCalled();
    });

    it("should propagate invitation creation errors", async () => {
        const { useCase, invitationRepository } = makeSut();
        invitationRepository.create.mockRejectedValue(new Error("Invitation creation failed"));
        await expect(useCase.execute(makeInput())).rejects.toThrow("Invitation creation failed");
    });

    it("should propagate delivery strategy errors", async () => {
        const { useCase, generateMagicLinkMock } = makeSut();
        generateMagicLinkMock.mockImplementation(() => {
            throw new Error("Delivery failed");
        });
        await expect(useCase.execute(makeInput())).rejects.toThrow("Delivery failed");
    });
});
