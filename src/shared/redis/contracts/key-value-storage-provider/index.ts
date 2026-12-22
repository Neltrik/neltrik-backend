export abstract class KeyValueStorageProvider {
    abstract set(key: string, value: string, ttlSeconds?: number): Promise<void>;
    abstract get(key: string): Promise<string | null>;
    abstract delete(key: string): Promise<void>;
}
