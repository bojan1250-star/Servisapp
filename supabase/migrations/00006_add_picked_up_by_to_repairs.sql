
ALTER TABLE public.repairs
  ADD COLUMN IF NOT EXISTS picked_up_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL;
