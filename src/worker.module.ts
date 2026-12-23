import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { AuthenticationModule } from "./core/authentication/authentication.module";
import { AuthorizationModule } from "./core/authorization/authorization.module";
import { CompanyModule } from "./core/company/company.module";
import { FileStorageModule } from "./core/file-storage/file-storage.module";
import { NotificationsModule } from "./core/notifications/notifications.module";
import { TenantModule } from "./core/tenant/tenant.module";
import { PrismaModule } from "./prisma";
import { AuthModule } from "./shared/auth/auth.module";
import { IdGeneratorModule } from "./shared/id-generator";
import { JobsModule } from "./shared/jobs/jobs.module";
import { OutboxModule } from "./shared/outbox/outbox.module";
import { OutboxScheduler } from "./shared/outbox/scheduler";
import { RedisModule } from "./shared/redis/redis.module";
import { WorkerBootstrap } from "./worker.bootstrap";

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        DiscoveryModule,
        PrismaModule,
        AuthModule,
        JobsModule,
        IdGeneratorModule,
        OutboxModule,
        RedisModule,
        FileStorageModule,
        NotificationsModule,
        TenantModule,
        AuthenticationModule,
        AuthorizationModule,
        CompanyModule,
    ],
    providers: [WorkerBootstrap, OutboxScheduler],
})
export class WorkerModule {}
