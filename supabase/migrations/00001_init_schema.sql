
-- 1. ENUM types
CREATE TYPE public.user_role AS ENUM ('serviser', 'prodavac');

CREATE TYPE public.repair_status AS ENUM (
  'Dijagnostika',
  'U radu',
  'Čeka se dio',
  'Završeno',
  'Preuzeto',
  'Otkazano'
);

-- 2. Profiles table
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  role public.user_role NOT NULL DEFAULT 'prodavac',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 3. Repairs table
CREATE TABLE public.repairs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id text UNIQUE NOT NULL,
  client_name text NOT NULL,
  phone text NOT NULL,
  email text,
  device_model text NOT NULL,
  serial_number text NOT NULL,
  fault_description text NOT NULL,
  work_notes text,
  parts_cost numeric(10,2) NOT NULL DEFAULT 0.00,
  customer_price numeric(10,2) NOT NULL DEFAULT 0.00,
  status public.repair_status NOT NULL DEFAULT 'Dijagnostika',
  intake_date date NOT NULL DEFAULT CURRENT_DATE,
  pickup_date date,
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.repairs ENABLE ROW LEVEL SECURITY;

-- 4. Parts table
CREATE TABLE public.parts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  part_id text UNIQUE NOT NULL,
  name text NOT NULL,
  platform_revision text NOT NULL,
  quantity integer NOT NULL DEFAULT 0,
  shelf_location text NOT NULL DEFAULT '-',
  purchase_cost numeric(10,2) NOT NULL DEFAULT 0.00,
  installation_price numeric(10,2) NOT NULL DEFAULT 0.00,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.parts ENABLE ROW LEVEL SECURITY;

-- 5. Auto-generate order_id and part_id via sequences
CREATE SEQUENCE repairs_order_seq START 101;
CREATE SEQUENCE parts_seq START 1001;

CREATE OR REPLACE FUNCTION generate_order_id()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.order_id IS NULL OR NEW.order_id = '' THEN
    NEW.order_id := 'RN-' || nextval('repairs_order_seq')::text;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_generate_order_id
  BEFORE INSERT ON public.repairs
  FOR EACH ROW EXECUTE FUNCTION generate_order_id();

CREATE OR REPLACE FUNCTION generate_part_id()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.part_id IS NULL OR NEW.part_id = '' THEN
    NEW.part_id := 'PART-' || nextval('parts_seq')::text;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_generate_part_id
  BEFORE INSERT ON public.parts
  FOR EACH ROW EXECUTE FUNCTION generate_part_id();

-- 6. Auth trigger: sync new users to profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'prodavac')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 7. Helper function to get user role (SECURITY DEFINER to avoid RLS recursion)
CREATE OR REPLACE FUNCTION public.get_user_role(uid uuid)
RETURNS public.user_role
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = uid;
$$;

-- 8. RLS Policies for profiles
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Users can update own profile (except role)" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (role IS NOT DISTINCT FROM get_user_role(auth.uid()));

CREATE POLICY "Serviseri have full access to profiles" ON public.profiles
  FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) = 'serviser'::public.user_role);

-- 9. RLS Policies for repairs
-- Both roles can view all repairs
CREATE POLICY "Authenticated can view all repairs" ON public.repairs
  FOR SELECT TO authenticated USING (true);

-- Both roles can insert repairs
CREATE POLICY "Authenticated can insert repairs" ON public.repairs
  FOR INSERT TO authenticated WITH CHECK (true);

-- Only serviseri can update repairs
CREATE POLICY "Serviseri can update repairs" ON public.repairs
  FOR UPDATE TO authenticated
  USING (get_user_role(auth.uid()) = 'serviser'::public.user_role);

-- Only serviseri can delete repairs
CREATE POLICY "Serviseri can delete repairs" ON public.repairs
  FOR DELETE TO authenticated
  USING (get_user_role(auth.uid()) = 'serviser'::public.user_role);

-- Prodavci can update only: status to Preuzeto and pickup_date (handled via RLS allowing update for authenticated)
-- We allow prodavci to update too, but frontend will enforce business rules
CREATE POLICY "Prodavci can mark as preuzeto" ON public.repairs
  FOR UPDATE TO authenticated
  USING (get_user_role(auth.uid()) = 'prodavac'::public.user_role)
  WITH CHECK (status = 'Preuzeto'::public.repair_status);

-- 10. RLS Policies for parts
-- Only serviseri can manage parts
CREATE POLICY "Serviseri full access to parts" ON public.parts
  FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) = 'serviser'::public.user_role);
