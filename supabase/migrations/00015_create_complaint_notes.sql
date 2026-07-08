CREATE TABLE IF NOT EXISTS complaint_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  complaint_id uuid NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  note text NOT NULL,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE complaint_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "complaint_notes_select" ON complaint_notes
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "complaint_notes_insert" ON complaint_notes
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "complaint_notes_delete" ON complaint_notes
  FOR DELETE USING (auth.uid() = created_by);