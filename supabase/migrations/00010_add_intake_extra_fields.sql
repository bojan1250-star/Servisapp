
ALTER TABLE repairs
  ADD COLUMN IF NOT EXISTS branch        text        NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS address       text        NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS intake_note   text        NULL,
  ADD COLUMN IF NOT EXISTS accessories   text        NULL;
