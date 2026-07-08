import React, { useState } from 'react';
import type { Complaint, ComplaintStatus } from '@/types/types';
import { printComplaintRevers } from '@/lib/print';

interface Props {
  complaint: Complaint | null;
  userId: string;
  onClose: () => void;
  onSubmit: (id: string, status: ComplaintStatus, resolutionNotes: string, closedBy: string) => Promise<void>;
}

const CloseComplaintModal: React.FC<Props> = ({ complaint, userId, onClose, onSubmit }) => {
  const [status, setStatus] = useState<ComplaintStatus>('Riješena');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  if (!complaint) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await onSubmit(complaint.id, status, notes, userId);
    printComplaintRevers({ ...complaint, status, resolution_notes: notes });
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl max-w-md w-full shadow-2xl">
        <div className="flex justify-between items-center border-b border-gray-700 pb-3 mb-4">
          <div>
            <h3 className="text-lg font-bold text-orange-400">✅ Zatvori Reklamaciju</h3>
            <span className="text-sm font-mono text-gray-400">{complaint.order_id} — {complaint.client_name}</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white font-bold text-xl">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-gray-900/50 p-3 rounded border border-gray-700 text-xs">
            <span className="text-gray-400 block mb-1">Uređaj:</span>
            <span className="text-indigo-300 font-semibold">{complaint.device_model}</span>
            <span className="text-gray-500 font-mono ml-2">SN: {complaint.serial_number}</span>
          </div>

          <div className="bg-gray-900/40 p-2 rounded border border-orange-700/30">
            <span className="text-orange-400 text-xs font-bold block mb-1">Opis reklamacije:</span>
            <p className="text-gray-300 text-xs whitespace-pre-wrap">{complaint.complaint_description}</p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Ishod Reklamacije *</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value as ComplaintStatus)}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500"
            >
              <option value="Riješena">📦 Riješena</option>
              <option value="Odobrena zamjena">🔄 Odobrena zamjena</option>
              <option value="Odradjena popravka">🔧 Odradjena popravka</option>
              <option value="Odobren povrat novca">💰 Odobren povrat novca</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Napomena / Rješenje</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={4}
              placeholder="Opišite kako je reklamacija riješena..."
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded font-semibold text-sm transition">
              Odustani
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 px-4 py-2 bg-orange-600 hover:bg-orange-500 rounded font-bold text-sm text-white transition disabled:opacity-60">
              {loading ? 'Čuvanje...' : '✅ Zatvori Reklamaciju'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CloseComplaintModal;
