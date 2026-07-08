import { supabase } from '@/db/supabase';
import type { Repair, Part, Profile, PurchaseOrder, RepairPart, Complaint } from '@/types/types';

// ── REPAIRS ──────────────────────────────────────────────────────────────────

export async function fetchRepairs(): Promise<Repair[]> {
  const { data, error } = await supabase
    .from('repairs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function createRepair(payload: Omit<Repair, 'id' | 'order_id' | 'created_at'>): Promise<Repair> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { ...insertPayload } = payload;
  const { data, error } = await supabase.from('repairs').insert([insertPayload]).select().single();
  if (error) throw error;
  return data as Repair;
}

export async function updateRepair(id: string, payload: Partial<Repair>): Promise<void> {
  const { error } = await supabase.from('repairs').update(payload).eq('id', id);
  if (error) throw error;
}

export async function deleteRepair(id: string): Promise<void> {
  const { error } = await supabase.from('repairs').delete().eq('id', id);
  if (error) throw error;
}

// ── PARTS ─────────────────────────────────────────────────────────────────────

export async function fetchParts(): Promise<Part[]> {
  const { data, error } = await supabase
    .from('parts')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function createPart(payload: Omit<Part, 'id' | 'part_id' | 'created_at'>): Promise<void> {
  const { error } = await supabase.from('parts').insert([{ ...payload, part_id: '' }]);
  if (error) throw error;
}

export async function updatePartQuantity(id: string, quantity: number): Promise<void> {
  const { error } = await supabase.from('parts').update({ quantity }).eq('id', id);
  if (error) throw error;
}

export async function deletePart(id: string): Promise<void> {
  const { error } = await supabase.from('parts').delete().eq('id', id);
  if (error) throw error;
}

// ── PURCHASE ORDERS ───────────────────────────────────────────────────────────

export async function fetchPurchaseOrders(): Promise<PurchaseOrder[]> {
  const { data, error } = await supabase
    .from('purchase_orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function createPurchaseOrder(
  payload: Omit<PurchaseOrder, 'id' | 'unit_cost' | 'created_at'> & {
    platform_revision?: string;
    shelf_location?: string;
    installation_price?: number;
  },
): Promise<void> {
  const totalCost  = payload.base_price * (1 + payload.vat_rate / 100) + payload.customs_amount;
  const newUnitCost = Math.round((totalCost / payload.quantity) * 10000) / 10000;

  // Auto-create part in magacin if no part_id yet
  let resolvedPartId = payload.part_id;
  if (!resolvedPartId && payload.part_description) {
    const { data: newPart, error: partErr } = await supabase
      .from('parts')
      .insert([{
        part_id: '',
        name: payload.part_description,
        platform_revision: payload.platform_revision ?? '',
        quantity: payload.quantity,
        shelf_location: payload.shelf_location ?? '',
        purchase_cost: newUnitCost,
        installation_price: payload.installation_price ?? 0,
      }])
      .select('id')
      .single();
    if (partErr) throw partErr;
    resolvedPartId = newPart.id;
  }

  const { error: insertErr } = await supabase.from('purchase_orders').insert([{
    part_id: resolvedPartId,
    part_description: payload.part_description,
    supplier: payload.supplier,
    order_date: payload.order_date,
    quantity: payload.quantity,
    base_price: payload.base_price,
    vat_rate: payload.vat_rate,
    customs_amount: payload.customs_amount,
    notes: payload.notes,
    created_by: payload.created_by,
  }]);
  if (insertErr) throw insertErr;

  // If part already existed (resolvedPartId was set from the start), update its quantity + cost
  if (payload.part_id && resolvedPartId) {
    const { data: existingPart, error: fetchErr } = await supabase
      .from('parts')
      .select('quantity')
      .eq('id', resolvedPartId)
      .single();
    if (fetchErr) throw fetchErr;
    const { error: updateErr } = await supabase
      .from('parts')
      .update({ quantity: (existingPart.quantity ?? 0) + payload.quantity, purchase_cost: newUnitCost })
      .eq('id', resolvedPartId);
    if (updateErr) throw updateErr;
  }
}

// ── REPAIR PARTS ──────────────────────────────────────────────────────────────

export async function fetchRepairParts(repairId: string): Promise<RepairPart[]> {
  const { data, error } = await supabase
    .from('repair_parts')
    .select('*')
    .eq('repair_id', repairId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function addRepairParts(
  items: Omit<RepairPart, 'id' | 'created_at'>[],
): Promise<void> {
  if (items.length === 0) return;
  const { error } = await supabase.from('repair_parts').insert(items);
  if (error) throw error;

  // deduct stock for each part
  for (const item of items) {
    const { data: part, error: fe } = await supabase
      .from('parts')
      .select('quantity')
      .eq('id', item.part_id)
      .single();
    if (fe) throw fe;
    const newQty = Math.max(0, (part.quantity ?? 0) - item.quantity_used);
    const { error: ue } = await supabase
      .from('parts')
      .update({ quantity: newQty })
      .eq('id', item.part_id);
    if (ue) throw ue;
  }
}

// ── COMPLAINTS ────────────────────────────────────────────────────────────────

export async function fetchComplaints(): Promise<Complaint[]> {
  const { data, error } = await supabase
    .from('complaints')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function createComplaint(payload: Omit<Complaint, 'id' | 'order_id' | 'created_at'>): Promise<Complaint> {
  const { data, error } = await supabase.from('complaints').insert([payload]).select().single();
  if (error) throw error;
  return data as Complaint;
}

export async function updateComplaint(id: string, payload: Partial<Complaint>): Promise<void> {
  const { error } = await supabase.from('complaints').update(payload).eq('id', id);
  if (error) throw error;
}

export async function deleteComplaint(id: string): Promise<void> {
  const { error } = await supabase.from('complaints').delete().eq('id', id);
  if (error) throw error;
}

// ── PROFILES ──────────────────────────────────────────────────────────────────

export async function fetchProfile(uid: string): Promise<Profile | null> {
  const { data } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle();
  return data ?? null;
}

export async function fetchAllProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase.from('profiles').select('*');
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}
