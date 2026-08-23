CREATE TYPE "ReportReason" AS ENUM ('BROKEN_LINK', 'MISLEADING', 'SPAM', 'COPYRIGHT', 'HARMFUL', 'OTHER');
CREATE TYPE "ReportStatus" AS ENUM ('OPEN', 'RESOLVED', 'DISMISSED');

ALTER TABLE "Product" DROP CONSTRAINT IF EXISTS "Product_ownerId_fkey";
ALTER TABLE "Submission" DROP CONSTRAINT IF EXISTS "Submission_founderId_fkey";
ALTER TABLE "Submission" DROP CONSTRAINT IF EXISTS "Submission_reviewerId_fkey";

ALTER TABLE "Product" ADD CONSTRAINT "Product_ownerId_fkey"
  FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_founderId_fkey"
  FOREIGN KEY ("founderId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_reviewerId_fkey"
  FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "ProductReport" (
  "id" TEXT NOT NULL,
  "reason" "ReportReason" NOT NULL,
  "details" TEXT NOT NULL,
  "reporterEmail" TEXT,
  "status" "ReportStatus" NOT NULL DEFAULT 'OPEN',
  "resolution" TEXT,
  "productId" TEXT NOT NULL,
  "reporterId" TEXT,
  "resolvedById" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "resolvedAt" TIMESTAMP(3),
  CONSTRAINT "ProductReport_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ProductReport_status_createdAt_idx" ON "ProductReport"("status", "createdAt");
CREATE INDEX "ProductReport_productId_idx" ON "ProductReport"("productId");

ALTER TABLE "ProductReport" ADD CONSTRAINT "ProductReport_productId_fkey"
  FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProductReport" ADD CONSTRAINT "ProductReport_reporterId_fkey"
  FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ProductReport" ADD CONSTRAINT "ProductReport_resolvedById_fkey"
  FOREIGN KEY ("resolvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
