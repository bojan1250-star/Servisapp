
-- Super admin: full access to repairs (update + delete)
CREATE POLICY "Super admins can update repairs" ON public.repairs
  FOR UPDATE TO authenticated
  USING (get_user_role(auth.uid()) = 'super_admin'::public.user_role);

CREATE POLICY "Super admins can delete repairs" ON public.repairs
  FOR DELETE TO authenticated
  USING (get_user_role(auth.uid()) = 'super_admin'::public.user_role);

-- Super admin: full access to parts
CREATE POLICY "Super admins full access to parts" ON public.parts
  FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) = 'super_admin'::public.user_role);

-- Super admin: full access to profiles (view all staff)
CREATE POLICY "Super admins have full access to profiles" ON public.profiles
  FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) = 'super_admin'::public.user_role);
