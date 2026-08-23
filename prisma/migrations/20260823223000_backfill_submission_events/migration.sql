UPDATE "Submission"
SET "status" = 'PUBLISHED'
WHERE "status" = 'APPROVED' AND "publishedId" IS NOT NULL;

INSERT INTO "SubmissionEvent" (
  "id",
  "submissionId",
  "actorId",
  "fromStatus",
  "toStatus",
  "note",
  "createdAt"
)
SELECT
  'history_' || "id",
  "id",
  "founderId",
  NULL,
  "status",
  'Historical status imported during editorial workflow upgrade',
  COALESCE("reviewedAt", "createdAt")
FROM "Submission"
WHERE NOT EXISTS (
  SELECT 1 FROM "SubmissionEvent"
  WHERE "SubmissionEvent"."submissionId" = "Submission"."id"
);
