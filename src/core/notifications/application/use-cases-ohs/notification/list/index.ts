import { Injectable } from "@nestjs/common";

import { Notification } from "../../../../domain/entities";
import { NotificationRepository } from "../../../../domain/interfaces";

@Injectable()
export class ListNotificationsOhsUseCase {
    constructor(private readonly notificationRepository: NotificationRepository) {}

    public async execute(): Promise<Notification[]> {
        const notifications = await this.notificationRepository.listByEmail();
        return notifications;
    }
}
