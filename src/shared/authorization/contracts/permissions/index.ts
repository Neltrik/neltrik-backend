export abstract class PermissionChecker {
    public abstract hasPermission(companyId: string, userId: string, permission: string): Promise<boolean>;
}
