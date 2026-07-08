CREATE TABLE IF NOT EXISTS note_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  complaint_id uuid NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  note_id uuid NOT NULL REFERENCES complaint_notes(id) ON DELETE CASCADE,
  sender_name text NOT NULL,
  complaint_order_id text NOT NULL,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE note_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "note_notif_select" ON note_notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "note_notif_insert" ON note_notifications
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "note_notif_update" ON note_notifications
  FOR UPDATE USING (auth.uid() = user_id);

ALTER PUBLICATION supabase_realtime ADD TABLE note_notifications;