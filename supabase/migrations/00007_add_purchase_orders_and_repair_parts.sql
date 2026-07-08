
-- ── PURCHASE ORDERS (batch imports from AliExpress etc.) ──────────────────────
CREATE TABLE IF NOT EXISTS public.purchase_orders (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  part_id       uuid NOT NULL REFERENCES public.parts(id) ON DELETE CASCADE,
  supplier      text NOT NULL DEFAULT 'AliExpress',
  order_date    date NOT NULL DEFAULT CURRENT_DATE,
  quantity      integer NOT NULL CHECK (quantity > 0),
  base_price    numeric(10,2) NOT NULL CHECK (base_price >= 0),  -- total invoice price in €
  vat_rate      numeric(5,2)  NOT NULL DEFAULT 0 CHECK (vat_rate >= 0),   -- % e.g. 21
  customs_amount numeric(10,2) NOT NULL DEFAULT 0 CHECK (customs_amount >= 0), -- fixed € amount
  unit_cost     numeric(10,2) GENERATED ALWAYS AS (
    ROUND((base_price * (1 + vat_rate/100) + customs_amount) / NULLIF(quantity, 0), 4)
  ) STORED,
  notes         text,
  created_by    uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- ── REPAIR PARTS (parts used per repair) ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.repair_parts (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  repair_id         uuid NOT NULL REFERENCES public.repairs(id) ON DELETE CASCADE,
  part_id           uuid NOT NULL REFERENCES public.parts(id) ON DELETE RESTRICT,
  quantity_used     integer NOT NULL CHECK (quantity_used > 0),
  unit_cost_snap    numeric(10,2) NOT NULL DEFAULT 0,  -- snapshot of purchase_cost at time of install
  installation_price numeric(10,2) NOT NULL DEFAULT 0, -- price charged for this part in this repair
  created_at        timestamptz NOT NULL DEFAULT now()
);

-- ── RLS ──────────────────────────────────────────────────────────────────────
ALTER TABLE public.purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repair_parts    ENABLE ROW LEVEL SECURITY;

-- purchase_orders: serviser + super_admin full access; prodavac read
CREATE POLICY "Serviseri mogu upravljati narudžbinama" ON public.purchase_orders
  FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('serviser', 'super_admin'));

CREATE POLICY "Prodavci mogu čitati narudžbine" ON public.purchase_orders
  FOR SELECT TO authenticated
  USING (get_user_role(auth.uid()) = 'prodavac');

-- repair_parts: serviser + super_admin full; prodavac read
CREATE POLICY "Serviseri mogu upravljati ugradnjom dijelova" ON public.repair_parts
  FOR ALL TO authenticated
  USING (get_user_role(auth.uid()) IN ('serviser', 'super_admin'));

CREATE POLICY "Prodavci mogu čitati ugradnju dijelova" ON public.repair_parts
  FOR SELECT TO authenticated
  USING (get_user_role(auth.uid()) = 'prodavac');
