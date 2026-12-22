import { Injectable } from "@nestjs/common";
import { Redis } from "ioredis";

import { KeyValueStorageProvider } from "../../contracts";

@Injectable()
export class KeyValueStorage extends KeyValueStorageProvider {
    constructor(private readonly redis: Redis) {
        super();
    }

    public async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
        if (ttlSeconds) {
            await this.redis.set(key, value, "EX", ttlSeconds);
        } else {
            await this.redis.set(key, value);
        }
    }

    public async get(key: string): Promise<string | null> {
        return await this.redis.get(key);
    }

    public async delete(key: string): Promise<void> {
        await this.redis.del(key);
    }
}
