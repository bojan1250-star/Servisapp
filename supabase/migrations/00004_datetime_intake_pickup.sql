ALTER TABLE repairs
  ALTER COLUMN intake_date TYPE timestamptz USING intake_date::timestamptz,
  ALTER COLUMN pickup_date TYPE timestamptz USING pickup_date::timestamptz;