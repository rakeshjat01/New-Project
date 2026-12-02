/*
  Warnings:

  - You are about to drop the column `categoryId` on the `plans` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "plans" DROP CONSTRAINT "plans_categoryId_fkey";

-- DropIndex
DROP INDEX "plans_categoryId_idx";

-- AlterTable
ALTER TABLE "plans" DROP COLUMN "categoryId";
