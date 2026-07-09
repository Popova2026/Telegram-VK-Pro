-- AlterTable
ALTER TABLE "cases" ADD COLUMN "sourceUrl" TEXT;

-- AlterTable
ALTER TABLE "changes" ADD COLUMN "sourceUrl" TEXT;

-- AlterTable
ALTER TABLE "documents" ADD COLUMN "sourceUrl" TEXT;

-- AlterTable
ALTER TABLE "templates" ADD COLUMN "sourceUrl" TEXT;
