-- CreateEnum
CREATE TYPE "PartnerType" AS ENUM ('BANK', 'CONTRACTOR');

-- AlterTable
ALTER TABLE "Milestone" ADD COLUMN     "gate" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "gateDetail" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "metric" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Stat" ADD COLUMN     "description" TEXT NOT NULL DEFAULT '';

-- CreateTable
CREATE TABLE "KeyFeature" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "icon" TEXT NOT NULL DEFAULT 'zap',
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "KeyFeature_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Partner" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "PartnerType" NOT NULL,
    "shortName" TEXT NOT NULL DEFAULT '',
    "role" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "tag" TEXT NOT NULL DEFAULT '',
    "logoUrl" TEXT,
    "website" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Partner_pkey" PRIMARY KEY ("id")
);
