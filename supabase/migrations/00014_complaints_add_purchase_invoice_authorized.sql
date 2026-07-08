ALTER TABLE complaints
  ADD COLUMN IF NOT EXISTS purchase_date text,
  ADD COLUMN IF NOT EXISTS invoice_number text,
  ADD COLUMN IF NOT EXISTS authorized_service text;