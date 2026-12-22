import { Global, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import Redis from "ioredis";

import { KeyValueStorageProvider } from "./contracts";
import { KeyValueStorage } from "./infrastructure";

@Global()
@Module({
    imports: [ConfigModule],
    providers: [
        {
            provide: Redis,
            useFactory: (config: ConfigService) => {
                return new Redis(config.getOrThrow<string>("REDIS_URL"));
            },
            inject: [ConfigService],
        },
        {
            provide: KeyValueStorageProvider,
            useClass: KeyValueStorage,
        },
    ],
    exports: [Redis, KeyValueStorageProvider],
})
export class RedisModule {}
