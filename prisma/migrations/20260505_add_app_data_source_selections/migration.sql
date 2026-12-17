CREATE TABLE "AppDataSourceSelection" (
    "id" TEXT NOT NULL,
    "app" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "sourceType" TEXT,
    "datasetId" TEXT,
    "rowCounts" JSONB,
    "accountUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppDataSourceSelection_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AppDataSourceSelection_app_updatedAt_idx" ON "AppDataSourceSelection"("app", "updatedAt");
CREATE INDEX "AppDataSourceSelection_accountUserId_updatedAt_idx" ON "AppDataSourceSelection"("accountUserId", "updatedAt");
CREATE INDEX "AppDataSourceSelection_datasetId_idx" ON "AppDataSourceSelection"("datasetId");

ALTER TABLE "AppDataSourceSelection" ADD CONSTRAINT "AppDataSourceSelection_accountUserId_fkey" FOREIGN KEY ("accountUserId") REFERENCES "AccountUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- This folder sorts before 20260505_add_workspace_datasets, so "WorkspaceDataset" may not exist yet. That migration adds this key when it is skipped here.
DO $$
BEGIN
  IF to_regclass('public."AppDataSourceSelection"') IS NOT NULL
     AND to_regclass('public."WorkspaceDataset"') IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'AppDataSourceSelection_datasetId_fkey') THEN
    ALTER TABLE "AppDataSourceSelection" ADD CONSTRAINT "AppDataSourceSelection_datasetId_fkey" FOREIGN KEY ("datasetId") REFERENCES "WorkspaceDataset"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
