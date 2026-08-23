-- Create category groups for BetaList-style browse taxonomy.
CREATE TABLE "CategoryGroup" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CategoryGroup_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CategoryGroup_slug_key" ON "CategoryGroup"("slug");

ALTER TABLE "Category"
ADD COLUMN "featured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "groupId" TEXT,
ADD COLUMN "order" INTEGER NOT NULL DEFAULT 0;

INSERT INTO "CategoryGroup" (
    "id",
    "slug",
    "name",
    "icon",
    "description",
    "order",
    "createdAt",
    "updatedAt"
)
VALUES (
    'default_category_group',
    'general',
    'General',
    'GEN',
    'Fallback group for legacy category rows.',
    0,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

UPDATE "Category"
SET "groupId" = 'default_category_group'
WHERE "groupId" IS NULL;

ALTER TABLE "Category"
ALTER COLUMN "groupId" SET NOT NULL;

ALTER TABLE "Category"
ADD CONSTRAINT "Category_groupId_fkey"
FOREIGN KEY ("groupId") REFERENCES "CategoryGroup"("id")
ON DELETE RESTRICT
ON UPDATE CASCADE;
