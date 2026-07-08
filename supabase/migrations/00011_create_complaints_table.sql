
-- Sequence for complaint order IDs: RK-101, RK-102, ...
CREATE SEQUENCE IF NOT EXISTS complaint_order_seq START 101;

-- Complaint status enum
DO $$ BEGIN
  CREATE TYPE complaint_status AS ENUM (
    'Nova',
    'U obradi',
    'Odobrena',
    'Odbijena',
    'Riješena'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS complaints (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id         text UNIQUE NOT NULL DEFAULT ('RK-' || nextval('complaint_order_seq')),
  client_name      text NOT NULL,
  phone            text NOT NULL,
  email            text,
  device_model     text NOT NULL,
  serial_number    text NOT NULL,
  complaint_description text NOT NULL,
  resolution_notes text,
  status           complaint_status NOT NULL DEFAULT 'Nova',
  intake_date      timestamptz NOT NULL DEFAULT now(),
  resolution_date  timestamptz,
  branch           text NOT NULL DEFAULT '',
  address          text NOT NULL DEFAULT '',
  intake_note      text,
  accessories      text,
  created_by       uuid REFERENCES profiles(id) ON DELETE SET NULL,
  closed_by        uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at       timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;

-- Serviser & prodavac: SELECT all
CREATE POLICY "complaints_select_all" ON complaints
  FOR SELECT USING (true);

-- Serviser (+ super_admin): INSERT
CREATE POLICY "complaints_insert_serviser" ON complaints
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('serviser','prodavac','super_admin'))
  );

-- Serviser: UPDATE own + super_admin: UPDATE all
CREATE POLICY "complaints_update_serviser" ON complaints
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('serviser','super_admin'))
  );

-- super_admin only: DELETE
CREATE POLICY "complaints_delete_superadmin" ON complaints
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin')
  );
