
-- DropTable
DROP TABLE "file_quotas";

-- DropForeignKey
ALTER TABLE "authentication_sessions"
DROP CONSTRAINT "authentication_sessions_owner_id_fkey";

-- RenameEnum
ALTER TYPE "UserStatus"
RENAME TO "OrganizationUserStatus";

-- RenameTable
ALTER TABLE "users"
RENAME TO "organization_users";

-- RenameIndex
ALTER INDEX "users_pkey"
RENAME TO "organization_users_pkey";

ALTER INDEX "users_email_key"
RENAME TO "organization_users_email_key";

ALTER INDEX "users_status_idx"
RENAME TO "organization_users_status_idx";

ALTER INDEX "users_tenant_id_idx"
RENAME TO "organization_users_tenant_id_idx";

-- RenameForeignKey
ALTER TABLE "organization_users"
RENAME CONSTRAINT "users_tenant_id_fkey"
TO "organization_users_tenant_id_fkey";
