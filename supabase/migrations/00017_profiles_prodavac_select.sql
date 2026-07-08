CREATE POLICY "Prodavci can view all profiles"
  ON profiles FOR SELECT
  USING (get_user_role(auth.uid()) = 'prodavac');