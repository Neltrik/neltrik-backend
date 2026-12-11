import { Injectable } from "@nestjs/common";

import { TenantSubscriptionNotFoundError } from "../../../../domain/errors";
import { TenantSubscriptionRepository } from "../../../../domain/interfaces";

@Injectable()
export class DeleteTenantSubscriptionUseCase {
    constructor(private readonly tenantSubscriptionRepository: TenantSubscriptionRepository) {}

    public async execute(id: string): Promise<void> {
        const subscription = await this.tenantSubscriptionRepository.get(id);
        if (!subscription) {
            throw new TenantSubscriptionNotFoundError();
        }
        await this.tenantSubscriptionRepository.delete(id);
    }
}
