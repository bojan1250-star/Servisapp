import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/layouts/Navbar';
import { fetchRepairs, fetchParts, createRepair, updateRepair, deleteRepair, createPart, updatePartQuantity, deletePart, fetchAllProfiles, fetchPurchaseOrders, createPurchaseOrder, addRepairParts, fetchComplaints, createComplaint, updateComplaint, deleteComplaint } from '@/services/api';
import type { Repair, Part, RepairStatus, Profile, PurchaseOrder, Complaint, ComplaintStatus, NoteNotification } from '@/types/types';
import { toast } from 'sonner';
import { printRevers, printComplaintRevers } from '@/lib/print';
import { supabase } from '@/db/supabase';

import StatsSection from '@/components/dashboard/StatsSection';
import RepairsTab from '@/components/dashboard/RepairsTab';
import PartsTab from '@/components/dashboard/PartsTab';
import RegisterUsersPanel from '@/components/dashboard/RegisterUsersPanel';
import EarningsPanel from '@/components/dashboard/EarningsPanel';
import StaffReportPanel from '@/components/dashboard/StaffReportPanel';
import StaffProfilesPanel from '@/components/dashboard/StaffProfilesPanel';
import ComplaintsTab from '@/components/complaints/ComplaintsTab';
import CloseOrderModal from '@/components/modals/CloseOrderModal';
import PurchaseOrderModal from '@/components/modals/PurchaseOrderModal';
import ViewOrderModal from '@/components/modals/ViewOrderModal';
import NotificationModal from '@/components/modals/NotificationModal';
import ConfirmPickupModal from '@/components/modals/ConfirmPickupModal';

export type ActiveTab = 'popravke' | 'reklamacije' | 'delovi' | 'registracija' | 'zarada' | 'osoblje';

const DashboardPage: React.FC = () => {
  const { profile } = useAuth();
  const isServiser = profile?.role === 'serviser' || profile?.role === 'super_admin';

  const [activeTab, setActiveTab] = useState<ActiveTab>('popravke');
  const [repairs, setRepairs] = useState<Repair[]>([]);
  const [parts, setParts] = useState<Part[]>([]);
  const [loadingRepairs, setLoadingRepairs] = useState(true);
  const [loadingParts, setLoadingParts] = useState(true);

  const [closeOrderId, setCloseOrderId] = useState<string | null>(null);
  const [viewRepair, setViewRepair] = useState<Repair | null>(null);
  const [notifRepair, setNotifRepair] = useState<Repair | null>(null);
  const [pickupRepair, setPickupRepair] = useState<Repair | null>(null);
  const [profilesMap, setProfilesMap] = useState<Record<string, Profile>>({});
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [_loadingComplaints, setLoadingComplaints] = useState(false);
  const [notifComplaint, setNotifComplaint] = useState<Complaint | null>(null);

  const loadComplaints = useCallback(async () => {
    setLoadingComplaints(true);
    try { setComplaints(await fetchComplaints()); }
    catch { toast.error('Greška pri učitavanju reklamacija.'); }
    finally { setLoadingComplaints(false); }
  }, []);

  const loadRepairs = useCallback(async () => {
    setLoadingRepairs(true);
    try { setRepairs(await fetchRepairs()); }
    catch { toast.error('Greška pri učitavanju naloga.'); }
    finally { setLoadingRepairs(false); }
  }, []);

  const loadParts = useCallback(async () => {
    setLoadingParts(true);
    try { setParts(await fetchParts()); }
    catch { toast.error('Greška pri učitavanju dijelova.'); }
    finally { setLoadingParts(false); }
  }, []);

  useEffect(() => { loadRepairs(); }, [loadRepairs]);
  useEffect(() => { loadComplaints(); }, [loadComplaints]);
  useEffect(() => {
    fetchAllProfiles().then(profiles => {
      const map: Record<string, Profile> = {};
      profiles.forEach(p => { map[p.id] = p; });
      setProfilesMap(map);
    }).catch(() => {});
  }, []);
  useEffect(() => {
    if (isServiser) {
      loadParts();
      fetchPurchaseOrders().then(setPurchaseOrders).catch(() => {});
    }
  }, [loadParts, isServiser]);

  // Realtime: notify current user when a new note is added to a complaint they participated in
  useEffect(() => {
    const userId = profile?.id;
    if (!userId) return;
    const channel = supabase
      .channel(`note_notifications:${userId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'note_notifications', filter: `user_id=eq.${userId}` },
        (payload) => {
          const notif = payload.new as NoteNotification;
          toast.info(`💬 ${notif.sender_name} dodao komentar na reklamaciju ${notif.complaint_order_id}`, {
            duration: 6000,
            description: 'Otvorite Tok reklamacije za detalje.',
          });
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [profile?.id]);

  const handleCreateRepair = async (payload: Omit<Repair, 'id' | 'order_id' | 'created_at'>): Promise<Repair | null> => {
    try {
      const created = await createRepair(payload);
      await loadRepairs();
      toast.success('Nalog je kreiran.');
      return created;
    } catch { toast.error('Greška pri kreiranju naloga.'); return null; }
  };

  const handleStatusChange = async (id: string, newStatus: RepairStatus) => {
    if (newStatus === 'Završeno') { setCloseOrderId(id); return; }
    if (newStatus === 'Otkazano') {
      if (!window.confirm('Označiti nalog kao Otkazano?')) return;
    }
    try {
      await updateRepair(id, { status: newStatus });
      setRepairs(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
    } catch { toast.error('Greška pri promjeni statusa.'); }
  };

  const handleCloseOrder = async (
    id: string,
    workNotes: string,
    partsCost: number,
    customerPrice: number,
    usedParts: { part_id: string; quantity_used: number; unit_cost_snap: number; installation_price: number }[],
  ) => {
    try {
      const closedBy = profile?.id ?? null;
      await updateRepair(id, { status: 'Završeno', work_notes: workNotes, parts_cost: partsCost, customer_price: customerPrice, closed_by: closedBy });
      if (usedParts.length > 0) {
        await addRepairParts(usedParts.map(p => ({ ...p, repair_id: id })));
        await loadParts(); // refresh stock
      }
      await loadRepairs();
      const updated = repairs.find(r => r.id === id);
      if (updated) setNotifRepair({ ...updated, status: 'Završeno', work_notes: workNotes, customer_price: customerPrice, parts_cost: partsCost, closed_by: closedBy });
      setCloseOrderId(null);
      toast.success('Popravka je završena.');
    } catch { toast.error('Greška pri završavanju naloga.'); }
  };

  const handleConfirmPickup = async (id: string) => {
    const nowISO = new Date().toISOString();
    const pickedUpBy = profile?.id ?? null;
    try {
      await updateRepair(id, { status: 'Preuzeto', pickup_date: nowISO, picked_up_by: pickedUpBy });
      setRepairs(prev => prev.map(r => r.id === id ? { ...r, status: 'Preuzeto', pickup_date: nowISO, picked_up_by: pickedUpBy } : r));
      setPickupRepair(null);
      toast.success('Uređaj je evidentiran kao preuzet.');
    } catch { toast.error('Greška pri evidentiranju preuzimanja.'); }
  };

  const handleDeleteRepair = async (id: string) => {
    if (!window.confirm('Trajno obrisati ovaj nalog?')) return;
    try {
      await deleteRepair(id);
      setRepairs(prev => prev.filter(r => r.id !== id));
      toast.success('Nalog je obrisan.');
    } catch { toast.error('Greška pri brisanju naloga.'); }
  };

  // ── COMPLAINTS ──────────────────────────────────────────────────────────────
  const handleCreateComplaint = async (payload: Omit<Complaint, 'id' | 'order_id' | 'created_at'>): Promise<Complaint | null> => {
    try {
      const created = await createComplaint(payload);
      await loadComplaints();
      toast.success(`Reklamacija ${created.order_id} je kreirana.`);
      // auto-print revers on intake
      await printComplaintRevers(created);
      return created;
    } catch { toast.error('Greška pri kreiranju reklamacije.'); return null; }
  };

  const handleComplaintStatusChange = async (id: string, status: ComplaintStatus) => {
    try {
      await updateComplaint(id, { status });
      setComplaints(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    } catch { toast.error('Greška pri promjeni statusa reklamacije.'); }
  };

  const handleCloseComplaint = async (id: string, status: ComplaintStatus, resolutionNotes: string, closedBy: string) => {
    try {
      // build notif object from current state BEFORE reloading
      const existing = complaints.find(c => c.id === id);
      await updateComplaint(id, { status, resolution_notes: resolutionNotes, closed_by: closedBy, resolution_date: new Date().toISOString() });
      await loadComplaints();
      if (existing) setNotifComplaint({ ...existing, status, resolution_notes: resolutionNotes, closed_by: closedBy });
      toast.success('Reklamacija je zatvorena.');
    } catch { toast.error('Greška pri zatvaranju reklamacije.'); }
  };

  const handleComplaintPickup = async (id: string) => {
    try {
      await updateComplaint(id, { status: 'Preuzeto', resolution_date: new Date().toISOString() });
      setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: 'Preuzeto' as const, resolution_date: new Date().toISOString() } : c));
      toast.success('Uređaj evidentiran kao preuzet.');
    } catch { toast.error('Greška pri evidentiranju preuzimanja.'); }
  };

  const handleDeleteComplaint = async (id: string) => {
    if (!window.confirm('Trajno obrisati ovu reklamaciju?')) return;
    try {
      await deleteComplaint(id);
      setComplaints(prev => prev.filter(c => c.id !== id));
      toast.success('Reklamacija je obrisana.');
    } catch { toast.error('Greška pri brisanju reklamacije.'); }
  };

  const handleCreatePart = async (payload: Omit<Part, 'id' | 'part_id' | 'created_at'>): Promise<boolean> => {
    try {
      await createPart(payload);
      await loadParts();
      toast.success('Dio je dodat na stanje.');
      return true;
    } catch { toast.error('Greška pri dodavanju dijela.'); return false; }
  };

  const handleChangeQty = async (id: string, delta: number) => {
    const part = parts.find(p => p.id === id);
    if (!part) return;
    const newQty = Math.max(0, part.quantity + delta);
    try {
      await updatePartQuantity(id, newQty);
      setParts(prev => prev.map(p => p.id === id ? { ...p, quantity: newQty } : p));
    } catch { toast.error('Greška pri ažuriranju količine.'); }
  };

  const handleDeletePart = async (id: string) => {
    if (!window.confirm('Obrisati dio iz zaliha?')) return;
    try {
      await deletePart(id);
      setParts(prev => prev.filter(p => p.id !== id));
      toast.success('Dio je obrisan.');
    } catch { toast.error('Greška pri brisanju dijela.'); }
  };

  const closeOrderRepair = repairs.find(r => r.id === closeOrderId) ?? null;

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col text-gray-100">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="container mx-auto p-4 md:p-6 flex-1">
        <StatsSection repairs={repairs} parts={parts} complaints={complaints} isServiser={isServiser} activeTab={activeTab} totalUsers={Object.keys(profilesMap).length} />

        {activeTab === 'popravke' && (
          <RepairsTab
            repairs={repairs}
            loading={loadingRepairs}
            isServiser={isServiser}
            canDelete={profile?.role === 'super_admin'}
            userId={profile?.id ?? ''}
            profilesMap={profilesMap}
            onCreateRepair={handleCreateRepair}
            onStatusChange={handleStatusChange}
            onView={setViewRepair}
            onPickup={setPickupRepair}
            onDelete={handleDeleteRepair}
            onPrint={printRevers}
          />
        )}
        {activeTab === 'reklamacije' && (
          <ComplaintsTab
            complaints={complaints}
            isServiser={isServiser}
            canManage={!!profile}
            canDelete={profile?.role === 'super_admin'}
            userId={profile?.id ?? ''}
            profilesMap={profilesMap}
            onCreateComplaint={handleCreateComplaint}
            onStatusChange={handleComplaintStatusChange}
            onCloseComplaint={handleCloseComplaint}
            onPickup={handleComplaintPickup}
            onDelete={handleDeleteComplaint}
            notifComplaint={notifComplaint}
            onCloseNotif={() => setNotifComplaint(null)}
          />
        )}
        {activeTab === 'delovi' && isServiser && (
          <PartsTab
            parts={parts}
            loading={loadingParts}
            purchaseOrders={purchaseOrders}
            isSuperAdmin={profile?.role === 'super_admin'}
            onChangeQty={handleChangeQty}
            onDeletePart={handleDeletePart}
            onNewOrder={() => setShowPurchaseModal(true)}
          />
        )}
        {activeTab === 'registracija' && profile?.role === 'super_admin' && (
          <RegisterUsersPanel currentUserId={profile?.id} />
        )}
        {activeTab === 'osoblje' && profile?.role === 'super_admin' && (
          <StaffProfilesPanel repairs={repairs} profilesMap={profilesMap} />
        )}
        {activeTab === 'zarada' && profile?.role === 'super_admin' && (
          <div className="space-y-8">
            <EarningsPanel repairs={repairs} profilesMap={profilesMap} />
            <StaffReportPanel repairs={repairs} profilesMap={profilesMap} />
          </div>
        )}
      </div>

      <CloseOrderModal
        repair={closeOrderRepair}
        parts={parts}
        onClose={() => setCloseOrderId(null)}
        onSubmit={handleCloseOrder}
      />
      <PurchaseOrderModal
        open={showPurchaseModal}
        createdBy={profile?.id ?? null}
        onClose={() => setShowPurchaseModal(false)}
        onSubmit={async (payload: Parameters<typeof createPurchaseOrder>[0]) => {
          await createPurchaseOrder(payload);
          await loadParts();
          const updated = await fetchPurchaseOrders();
          setPurchaseOrders(updated);
          toast.success(`${payload.part_description} dodano u magacin (${payload.quantity} kom).`);
        }}
      />
      <ViewOrderModal
        repair={viewRepair}
        isServiser={isServiser}
        profilesMap={profilesMap}
        onClose={() => setViewRepair(null)}
      />
      <NotificationModal
        repair={notifRepair}
        onClose={() => setNotifRepair(null)}
      />
      <ConfirmPickupModal
        repair={pickupRepair}
        onClose={() => setPickupRepair(null)}
        onConfirm={handleConfirmPickup}
      />
      <div id="printSection" className="hidden" />
    </div>
  );
};

export default DashboardPage;
