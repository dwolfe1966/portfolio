-- Add password credentials to workspace accounts while preserving existing passwordless rows.
-- This folder sorts before 20260505_add_account_users, which creates "AccountUser".
-- On a fresh database the table does not exist yet, so this is a no-op there and
-- 20260505_add_account_users adds the same columns after creating the table.
ALTER TABLE IF EXISTS "AccountUser"
  ADD COLUMN IF NOT EXISTS "passwordHash" TEXT,
  ADD COLUMN IF NOT EXISTS "passwordSetAt" TIMESTAMP(3);
