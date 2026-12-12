import { forwardRef, HttpStatus, Module } from "@nestjs/common";

import { TenantModule } from "@/core/tenant/tenant.module";
import { DomainStatusRegistry } from "@/shared/http";

import { NotificationApi } from "./api";
import { NotificationApiImpl } from "./api/notifications/impl";
import { SendNotificationJobsUseCase } from "./application/jobs/send-notification";
import {
    ActivateNotificationTemplateUseCase,
    CreateNotificationPreferenceUseCase,
    CreateNotificationTemplateUseCase,
    DeleteNotificationPreferenceUseCase,
    DesactivateNotificationTemplateUseCase,
    GetNotificationPreferenceUseCase,
    GetNotificationTemplateUseCase,
    ListNotificationPreferencesUseCase,
    ListNotificationsUseCase,
    ListNotificationTemplatesUseCase,
    MarkAllNotificationsAsReadUseCase,
    MarkNotificationAsReadUseCase,
    UpdateNotificationPreferenceUseCase,
    UpdateNotificationTemplateUseCase,
} from "./application/use-cases";
import {
    ResolveNotificationPreferenceInternalUseCase,
    ResolveNotificationTemplateInternalUseCase,
} from "./application/use-cases-internal";
import { ListNotificationsOhsUseCase, SendNotificationOhsUseCase } from "./application/use-cases-ohs";
import { DOMAIN_ERROR_CODES } from "./domain/errors";
import {
    EmailSenderFactory,
    NotificationPreferenceRepository,
    NotificationRepository,
    NotificationTemplateRepository,
    TemplateRenderer,
} from "./domain/interfaces";
import { StringInterpolationRenderer } from "./domain/renderers";
import { SendNotificationHandler } from "./infrastructure/jobs";
import { NodemailerEmailSender } from "./infrastructure/providers";
import {
    PrismaNotificationPreferenceRepository,
    PrismaNotificationRepository,
    PrismaNotificationTemplateRepository,
} from "./infrastructure/repositories";
import { EmailSenderFactoryImpl } from "./infrastructure/strategies";
import {
    NotificationController,
    NotificationPreferenceController,
    NotificationVariablesController,
    TemplateManagementController,
    TemplateStateController,
} from "./presentation/controllers";

@Module({
    controllers: [
        NotificationController,
        NotificationPreferenceController,
        NotificationVariablesController,
        TemplateManagementController,
        TemplateStateController,
    ],
    providers: [
        SendNotificationJobsUseCase,
        ActivateNotificationTemplateUseCase,
        CreateNotificationPreferenceUseCase,
        CreateNotificationTemplateUseCase,
        DeleteNotificationPreferenceUseCase,
        DesactivateNotificationTemplateUseCase,
        GetNotificationPreferenceUseCase,
        GetNotificationTemplateUseCase,
        ListNotificationPreferencesUseCase,
        ListNotificationsUseCase,
        ListNotificationTemplatesUseCase,
        MarkAllNotificationsAsReadUseCase,
        MarkNotificationAsReadUseCase,
        UpdateNotificationPreferenceUseCase,
        UpdateNotificationTemplateUseCase,
        ResolveNotificationPreferenceInternalUseCase,
        ResolveNotificationTemplateInternalUseCase,
        ListNotificationsOhsUseCase,
        SendNotificationOhsUseCase,
        NodemailerEmailSender,
        SendNotificationHandler,
        {
            provide: EmailSenderFactory,
            useClass: EmailSenderFactoryImpl,
        },
        {
            provide: NotificationApi,
            useClass: NotificationApiImpl,
        },
        {
            provide: NotificationRepository,
            useClass: PrismaNotificationRepository,
        },
        {
            provide: NotificationTemplateRepository,
            useClass: PrismaNotificationTemplateRepository,
        },
        {
            provide: NotificationPreferenceRepository,
            useClass: PrismaNotificationPreferenceRepository,
        },
        {
            provide: TemplateRenderer,
            useClass: StringInterpolationRenderer,
        },
    ],
    imports: [forwardRef(() => TenantModule)],
    exports: [NotificationApi],
})
export class NotificationsModule {
    public onModuleInit(): void {
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.NOTIFICATION_TEMPLATE_ALREADY_EXISTS, HttpStatus.CONFLICT);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.NOTIFICATION_PREFERENCE_ALREADY_EXISTS, HttpStatus.CONFLICT);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.NOTIFICATION_TEMPLATE_NOT_FOUND, HttpStatus.NOT_FOUND);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.NOTIFICATION_NOT_FOUND, HttpStatus.NOT_FOUND);
        DomainStatusRegistry.register(DOMAIN_ERROR_CODES.UNSUPPORTED_EMAIL_PROVIDER, HttpStatus.BAD_REQUEST);
    }
}
