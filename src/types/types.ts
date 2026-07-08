export type UserRole = 'serviser' | 'prodavac' | 'super_admin';

export type RepairStatus =
  | 'Dijagnostika'
  | 'U radu'
  | 'Čeka se dio'
  | 'Završeno'
  | 'Preuzeto'
  | 'Otkazano';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface Repair {
  id: string;
  order_id: string;
  client_name: string;
  phone: string;
  email: string | null;
  device_model: string;
  serial_number: string;
  fault_description: string;
  work_notes: string | null;
  parts_cost: number;
  customer_price: number;
  status: RepairStatus;
  intake_date: string;
  pickup_date: string | null;
  created_by: string | null;
  closed_by: string | null;
  picked_up_by: string | null;
  created_at: string;
  branch: string;
  address: string;
  intake_note: string | null;
  accessories: string | null;
}

export interface Part {
  id: string;
  part_id: string;
  name: string;
  platform_revision: string;
  quantity: number;
  shelf_location: string;
  purchase_cost: number;
  installation_price: number;
  created_at: string;
}

export interface PurchaseOrder {
  id: string;
  part_id: string | null;
  part_description: string | null;
  supplier: string;
  order_date: string;
  quantity: number;
  base_price: number;
  vat_rate: number;
  customs_amount: number;
  unit_cost: number;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

export interface RepairPart {
  id: string;
  repair_id: string;
  part_id: string;
  quantity_used: number;
  unit_cost_snap: number;
  installation_price: number;
  created_at: string;
}

export type ComplaintStatus =
  | 'Dijagnostika'
  | 'Nova'
  | 'Čeka se dio'
  | 'Čeka se dostava'
  | 'Čeka se knjižno'
  | 'Preuzeto'
  | 'Riješena'
  | 'Odobrena zamjena'
  | 'Odradjena popravka'
  | 'Odobren povrat novca';

export interface Complaint {
  id: string;
  order_id: string;
  client_name: string;
  phone: string;
  email: string | null;
  device_model: string;
  serial_number: string;
  complaint_description: string;
  resolution_notes: string | null;
  status: ComplaintStatus;
  intake_date: string;
  resolution_date: string | null;
  branch: string;
  address: string;
  intake_note: string | null;
  accessories: string | null;
  purchase_date: string | null;
  invoice_number: string | null;
  authorized_service: string | null;
  created_by: string | null;
  closed_by: string | null;
  created_at: string;
}

export interface NoteNotification {
  id: string;
  user_id: string;
  complaint_id: string;
  note_id: string;
  sender_name: string;
  complaint_order_id: string;
  is_read: boolean;
  created_at: string;
}

export interface ComplaintNote {
  id: string;
  complaint_id: string;
  note: string;
  created_by: string | null;
  created_at: string;
}

export interface DashboardStats {
  totalEarnings: number;
  monthlyEarnings: number;
  inventoryValue: number;
  activeDevices: number;
  waitingPickup: number;
}
