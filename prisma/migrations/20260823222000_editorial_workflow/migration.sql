ALTER TYPE "SubmissionStatus" ADD VALUE IF NOT EXISTS 'IN_REVIEW';
ALTER TYPE "SubmissionStatus" ADD VALUE IF NOT EXISTS 'CHANGES_REQUESTED';
ALTER TYPE "SubmissionStatus" ADD VALUE IF NOT EXISTS 'SCHEDULED';
ALTER TYPE "SubmissionStatus" ADD VALUE IF NOT EXISTS 'PUBLISHED';

ALTER TABLE "Submission"
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "scheduledFor" TIMESTAMP(3),
ADD COLUMN "reviewNote" TEXT,
ADD COLUMN "reviewerId" TEXT;

CREATE TABLE "SubmissionEvent" (
  "id" TEXT NOT NULL,
  "submissionId" TEXT NOT NULL,
  "actorId" TEXT,
  "fromStatus" "SubmissionStatus",
  "toStatus" "SubmissionStatus" NOT NULL,
  "note" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SubmissionEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "SubmissionEvent_submissionId_createdAt_idx"
ON "SubmissionEvent"("submissionId", "createdAt");

ALTER TABLE "Submission"
ADD CONSTRAINT "Submission_reviewerId_fkey"
FOREIGN KEY ("reviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "SubmissionEvent"
ADD CONSTRAINT "SubmissionEvent_submissionId_fkey"
FOREIGN KEY ("submissionId") REFERENCES "Submission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "SubmissionEvent"
ADD CONSTRAINT "SubmissionEvent_actorId_fkey"
FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
