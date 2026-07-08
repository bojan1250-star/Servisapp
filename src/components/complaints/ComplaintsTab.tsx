import React, { useState } from 'react';
import type { Complaint, ComplaintStatus, Profile } from '@/types/types';
import NewComplaintForm from './NewComplaintForm';
import ActiveComplaintsTable from './ActiveComplaintsTable';
import FinishedComplaintsTable from './FinishedComplaintsTable';
import ArchiveComplaintsTable from './ArchiveComplaintsTable';
import ViewComplaintModal from './ViewComplaintModal';
import CloseComplaintModal from './CloseComplaintModal';
import ConfirmPickupComplaintModal from './ConfirmPickupComplaintModal';
import ComplaintNotificationModal from './ComplaintNotificationModal';

interface Props {
  complaints: Complaint[];
  isServiser: boolean;
  canManage: boolean;
  canDelete: boolean;
  userId: string;
  profilesMap: Record<string, Profile>;
  onCreateComplaint: (payload: Omit<Complaint, 'id' | 'order_id' | 'created_at'>) => Promise<Complaint | null>;
  onStatusChange: (id: string, status: ComplaintStatus) => void;
  onCloseComplaint: (id: string, status: ComplaintStatus, notes: string, closedBy: string) => Promise<void>;
  onPickup: (id: string) => void;
  onDelete: (id: string) => void;
  notifComplaint: Complaint | null;
  onCloseNotif: () => void;
}

const ComplaintsTab: React.FC<Props> = ({
  complaints, isServiser, canManage, canDelete, userId, profilesMap,
  onCreateComplaint, onStatusChange, onCloseComplaint, onPickup, onDelete,
  notifComplaint, onCloseNotif,
}) => {
  const [viewComplaint, setViewComplaint] = useState<Complaint | null>(null);
  const [resolveComplaint, setResolveComplaint] = useState<Complaint | null>(null);
  const [pickupComplaint, setPickupComplaint] = useState<Complaint | null>(null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <NewComplaintForm userId={userId} onSubmit={onCreateComplaint} />
      </div>
      <div className="lg:col-span-2 space-y-6">
        <ActiveComplaintsTable
          complaints={complaints}
          isServiser={isServiser}
          canManage={canManage}
          userId={userId}
          profilesMap={profilesMap}
          onStatusChange={onStatusChange}
          onView={setViewComplaint}
          onResolve={setResolveComplaint}
        />
        <FinishedComplaintsTable
          complaints={complaints}
          isServiser={isServiser}
          canManage={canManage}
          onPickup={setPickupComplaint}
          onView={setViewComplaint}
        />
        <ArchiveComplaintsTable
          complaints={complaints}
          isServiser={isServiser}
          canManage={canManage}
          canDelete={canDelete}
          profilesMap={profilesMap}
          onView={setViewComplaint}
          onDelete={onDelete}
        />
      </div>

      {viewComplaint && (
        <ViewComplaintModal
          complaint={viewComplaint}
          isServiser={isServiser}
          profilesMap={profilesMap}
          onClose={() => setViewComplaint(null)}
        />
      )}
      {resolveComplaint && (
        <CloseComplaintModal
          complaint={resolveComplaint}
          userId={userId}
          onClose={() => setResolveComplaint(null)}
          onSubmit={onCloseComplaint}
        />
      )}
      {pickupComplaint && (
        <ConfirmPickupComplaintModal
          complaint={pickupComplaint}
          onClose={() => setPickupComplaint(null)}
          onConfirm={onPickup}
        />
      )}
      {notifComplaint && (
        <ComplaintNotificationModal
          complaint={notifComplaint}
          onClose={onCloseNotif}
        />
      )}
    </div>
  );
};

export default ComplaintsTab;
