-- AlterEnum
ALTER TYPE "TeamGroup" ADD VALUE 'TECHNICAL';

-- AlterTable
ALTER TABLE "TeamMember" ADD COLUMN     "badge" TEXT;
