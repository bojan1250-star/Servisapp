DROP POLICY IF EXISTS complaints_update_serviser ON complaints;
CREATE POLICY complaints_update_prodavac ON complaints
  FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role = ANY (ARRAY['serviser'::user_role, 'prodavac'::user_role, 'super_admin'::user_role])
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role = ANY (ARRAY['serviser'::user_role, 'prodavac'::user_role, 'super_admin'::user_role])
  ));