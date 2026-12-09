import { TenantSubscription } from "../../../../domain/entities";
import { TenantSubscriptionRepositorySpy } from "../../../../test-doubles";
import { ListTenantSubscriptionsUseCase } from "./index";
import type { ListTenantSubscriptionsInput } from "./input";

const makeInput = (): ListTenantSubscriptionsInput => ({
    tenantId: "tenant-id",
    limit: 20,
});

const makeTenantSubscription = (id = "subscription-id"): TenantSubscription => {
    const createdAt = new Date("2025-01-01T00:00:00.000Z");
    return TenantSubscription.create({
        id,
        tenantId: "tenant-id",
        planId: "plan-id",
        createdAt,
        updatedAt: createdAt,
    });
};

describe("ListTenantSubscriptionsUseCase", () => {
    const makeSut = () => {
        const tenantSubscriptionRepository = new TenantSubscriptionRepositorySpy();
        const useCase = new ListTenantSubscriptionsUseCase(tenantSubscriptionRepository);
        return { useCase, tenantSubscriptionRepository };
    };

    it("should return a list of tenant subscriptions successfully", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const input = makeInput();
        const mockSubscriptions = [makeTenantSubscription()];
        tenantSubscriptionRepository.listByTenantId.mockResolvedValue(mockSubscriptions);
        const result = await useCase.execute(input);
        expect(tenantSubscriptionRepository.listByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.listByTenantId).toHaveBeenCalledWith({
            tenantId: input.tenantId,
            limit: input.limit,
            cursor: input.cursor,
        });
        expect(result).toEqual({ subscriptions: mockSubscriptions, meta: { nextCursor: null, hasMore: false } });
    });

    it("should return an empty list when no tenant subscriptions are found", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const input = makeInput();
        tenantSubscriptionRepository.listByTenantId.mockResolvedValue([]);
        const result = await useCase.execute(input);
        expect(tenantSubscriptionRepository.listByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.listByTenantId).toHaveBeenCalledWith({
            tenantId: input.tenantId,
            limit: input.limit,
            cursor: input.cursor,
        });
        expect(result).toEqual({ subscriptions: [], meta: { nextCursor: null, hasMore: false } });
    });

    it("should return the first page and next cursor when there are more subscriptions than the limit", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const input: ListTenantSubscriptionsInput = { tenantId: "tenant-id", limit: 2 };
        const mockSubscriptions = [
            makeTenantSubscription("subscription-1"),
            makeTenantSubscription("subscription-2"),
            makeTenantSubscription("subscription-3"),
        ];
        tenantSubscriptionRepository.listByTenantId.mockResolvedValue(mockSubscriptions);
        const result = await useCase.execute(input);
        expect(tenantSubscriptionRepository.listByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.listByTenantId).toHaveBeenCalledWith({
            tenantId: input.tenantId,
            limit: input.limit,
            cursor: input.cursor,
        });
        expect(result).toEqual({
            subscriptions: [mockSubscriptions[0], mockSubscriptions[1]],
            meta: { nextCursor: "subscription-2", hasMore: true },
        });
    });

    it("should pass the cursor to the repository when provided", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const input: ListTenantSubscriptionsInput = { tenantId: "tenant-id", limit: 20, cursor: "subscription-1" };
        const mockSubscriptions = [makeTenantSubscription("subscription-2")];
        tenantSubscriptionRepository.listByTenantId.mockResolvedValue(mockSubscriptions);
        const result = await useCase.execute(input);
        expect(tenantSubscriptionRepository.listByTenantId).toHaveBeenCalledTimes(1);
        expect(tenantSubscriptionRepository.listByTenantId).toHaveBeenCalledWith({
            tenantId: input.tenantId,
            limit: input.limit,
            cursor: input.cursor,
        });
        expect(result).toEqual({ subscriptions: mockSubscriptions, meta: { nextCursor: null, hasMore: false } });
    });

    it("should filter subscriptions by tenant ID", async () => {
        const createdAt = new Date("2025-01-01T00:00:00.000Z");
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const input: ListTenantSubscriptionsInput = { tenantId: "another-tenant-id", limit: 20 };
        const mockSubscriptions = [
            TenantSubscription.create({
                id: "subscription-1",
                tenantId: "another-tenant-id",
                planId: "plan-id",
                createdAt,
                updatedAt: createdAt,
            }),
        ];
        tenantSubscriptionRepository.listByTenantId.mockResolvedValue(mockSubscriptions);
        const result = await useCase.execute(input);
        expect(tenantSubscriptionRepository.listByTenantId).toHaveBeenCalledWith({
            tenantId: "another-tenant-id",
            limit: input.limit,
            cursor: input.cursor,
        });
        expect(result.subscriptions).toEqual(mockSubscriptions);
    });

    it("should propagate repository errors when listing tenant subscriptions", async () => {
        const { useCase, tenantSubscriptionRepository } = makeSut();
        const error = new Error("Database error");
        tenantSubscriptionRepository.listByTenantId.mockRejectedValue(error);
        await expect(useCase.execute(makeInput())).rejects.toThrow("Database error");
        expect(tenantSubscriptionRepository.listByTenantId).toHaveBeenCalledTimes(1);
    });
});
