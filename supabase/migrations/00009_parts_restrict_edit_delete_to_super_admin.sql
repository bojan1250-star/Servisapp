
-- Drop overly broad existing policies on parts if any exist for serviser update/delete
DROP POLICY IF EXISTS "Serviseri mogu upravljati dijelovima" ON public.parts;
DROP POLICY IF EXISTS "Super admins full access to parts" ON public.parts;

-- Super admin: full access (insert, select, update, delete)
CREATE POLICY "Super admin full access to parts" ON public.parts
  FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) = 'super_admin'::public.user_role);

-- Serviser: can only SELECT and INSERT (no update, no delete)
CREATE POLICY "Serviseri mogu citati dijelove" ON public.parts
  FOR SELECT TO authenticated
  USING (get_user_role(auth.uid()) = 'serviser'::public.user_role);

CREATE POLICY "Serviseri mogu dodavati dijelove" ON public.parts
  FOR INSERT TO authenticated
  WITH CHECK (get_user_role(auth.uid()) = 'serviser'::public.user_role);

-- Prodavac: can only SELECT parts
CREATE POLICY "Prodavci mogu citati dijelove" ON public.parts
  FOR SELECT TO authenticated
  USING (get_user_role(auth.uid()) = 'prodavac'::public.user_role);
