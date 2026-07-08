import React from 'react';
import type { Repair, RepairStatus, Profile } from '@/types/types';
import NewRepairForm from '@/components/dashboard/NewRepairForm';
import ActiveRepairsTable from '@/components/dashboard/ActiveRepairsTable';
import FinishedRepairsTable from '@/components/dashboard/FinishedRepairsTable';
import ArchiveTable from '@/components/dashboard/ArchiveTable';

interface Props {
  repairs: Repair[];
  loading: boolean;
  isServiser: boolean;
  canDelete: boolean;
  userId: string;
  profilesMap: Record<string, Profile>;
  onCreateRepair: (payload: Omit<Repair, 'id' | 'order_id' | 'created_at'>) => Promise<Repair | null>;
  onStatusChange: (id: string, status: RepairStatus) => void;
  onView: (r: Repair) => void;
  onPickup: (r: Repair) => void;
  onDelete: (id: string) => void;
  onPrint: (r: Repair) => void | Promise<void>;
}

const RepairsTab: React.FC<Props> = ({
  repairs, loading, isServiser, canDelete, userId, profilesMap,
  onCreateRepair, onStatusChange, onView, onPickup, onDelete, onPrint,
}) => {
  void loading;
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1">
        <NewRepairForm isServiser={isServiser} userId={userId} onSubmit={onCreateRepair} />
      </div>
      <div className="lg:col-span-2 space-y-6">
        <ActiveRepairsTable
          repairs={repairs}
          isServiser={isServiser}
          onStatusChange={onStatusChange}
          onView={onView}
          onPrint={onPrint}
          onCloseOrder={r => onStatusChange(r.id, 'Završeno')}
        />
        <FinishedRepairsTable
          repairs={repairs}
          isServiser={isServiser}
          onPickup={onPickup}
          onView={onView}
          onPrint={onPrint}
        />
        <ArchiveTable
          repairs={repairs}
          isServiser={isServiser}
          canDelete={canDelete}
          profilesMap={profilesMap}
          onView={onView}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
};

export default RepairsTab;
