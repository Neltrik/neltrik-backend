/*
  Warnings:

  - Added the required column `company_id` to the `invitations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `role_id` to the `invitations` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "invitations" ADD COLUMN     "company_id" UUID NOT NULL,
ADD COLUMN     "role_id" UUID NOT NULL;

-- CreateIndex
CREATE INDEX "invitations_company_id_idx" ON "invitations"("company_id");

-- AddForeignKey
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
