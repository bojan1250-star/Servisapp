import React from 'react';
import type { Complaint } from '@/types/types';
import { formatDate, printComplaintRevers } from '@/lib/print';

interface Props {
  complaint: Complaint | null;
  onClose: () => void;
  onConfirm: (id: string) => void;
}

const ConfirmPickupComplaintModal: React.FC<Props> = ({ complaint, onClose, onConfirm }) => {
  if (!complaint) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl max-w-md w-full shadow-2xl">
        <div className="flex justify-between items-center border-b border-gray-700 pb-3 mb-4">
          <h3 className="text-lg font-bold text-green-400">✅ Potvrdi Preuzimanje</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white font-bold text-xl">&times;</button>
        </div>

        <div className="space-y-3 mb-5">
          <div className="bg-gray-900/50 p-3 rounded border border-gray-700">
            <span className="text-gray-400 text-xs block mb-1">Reklamacija</span>
            <span className="font-mono font-bold text-orange-400">{complaint.order_id}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-500 text-xs block">Klijent:</span>
              <span className="font-semibold text-white">{complaint.client_name}</span>
            </div>
            <div>
              <span className="text-gray-500 text-xs block">Telefon:</span>
              <span className="font-mono text-white">{complaint.phone}</span>
            </div>
            <div>
              <span className="text-gray-500 text-xs block">Uređaj:</span>
              <span className="text-indigo-300 font-semibold">{complaint.device_model}</span>
            </div>
            <div>
              <span className="text-gray-500 text-xs block">Datum prijema:</span>
              <span className="text-gray-300">{formatDate(complaint.intake_date)}</span>
            </div>
          </div>
          <div className="bg-gray-900/40 p-2 rounded border border-orange-700/30">
            <span className="text-orange-400 text-xs font-bold block">Ishod reklamacije:</span>
            <span className="text-sm font-bold text-blue-400">{complaint.status}</span>
            {complaint.resolution_notes && (
              <p className="text-gray-400 text-xs mt-1">{complaint.resolution_notes}</p>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded font-semibold text-sm transition">
            Odustani
          </button>
          <button onClick={() => { printComplaintRevers(complaint); onConfirm(complaint.id); onClose(); }}
            className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-500 rounded font-bold text-sm text-white transition shadow">
            ✅ Potvrdi Preuzimanje
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmPickupComplaintModal;
