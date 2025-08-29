/*
  Warnings:

  - Added the required column `updated_at` to the `Application` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Application" ADD COLUMN     "applied_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "feedback" TEXT,
ADD COLUMN     "reason" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;
