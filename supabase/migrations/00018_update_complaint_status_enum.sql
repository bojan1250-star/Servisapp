
-- Add new enum values
ALTER TYPE complaint_status ADD VALUE IF NOT EXISTS 'Čeka se dio';
ALTER TYPE complaint_status ADD VALUE IF NOT EXISTS 'Čeka se dostava';
ALTER TYPE complaint_status ADD VALUE IF NOT EXISTS 'Čeka se knjižno';
