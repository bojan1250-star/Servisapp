
ALTER TABLE public.purchase_orders
  ADD COLUMN IF NOT EXISTS part_description text,
  ALTER COLUMN part_id DROP NOT NULL;
