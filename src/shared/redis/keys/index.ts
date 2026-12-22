export const RedisKeys = {
    pendingRegistration: (email: string) => `pending_registration:${email}`,
} as const;
