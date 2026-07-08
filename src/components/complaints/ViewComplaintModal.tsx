import React from 'react';
import type { Complaint, Profile } from '@/types/types';
import { formatDate } from '@/lib/print';

interface Props {
  complaint: Complaint | null;
  isServiser: boolean;
  profilesMap: Record<string, Profile>;
  onClose: () => void;
}

const STATUS_COLORS: Record<string, string> = {
  'Nova':                 'text-orange-400',
  'Dijagnostika':         'text-indigo-400',
  'Čeka se dio':          'text-yellow-400',
  'Čeka se dostava':      'text-orange-300',
  'Čeka se knjižno':      'text-purple-400',
  'Riješena':             'text-blue-400',
  'Odobrena zamjena':     'text-cyan-400',
  'Odradjena popravka':   'text-green-400',
  'Odobren povrat novca': 'text-pink-400',
  'Preuzeto':             'text-gray-400',
};

const ViewComplaintModal: React.FC<Props> = ({ complaint, isServiser, profilesMap, onClose }) => {
  if (!complaint) return null;

  const createdByName = complaint.created_by ? (profilesMap[complaint.created_by]?.full_name ?? '—') : null;
  const closedByName  = complaint.closed_by  ? (profilesMap[complaint.closed_by]?.full_name  ?? '—') : null;
  const isResolved =
    complaint.status === 'Riješena' ||
    complaint.status === 'Odobrena zamjena' ||
    complaint.status === 'Odradjena popravka' ||
    complaint.status === 'Odobren povrat novca';

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl max-w-lg w-full shadow-2xl">
        <div className="flex justify-between items-center border-b border-gray-700 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-bold text-orange-400">📋 Detalji Reklamacije</h3>
            <span className="text-sm font-mono bg-gray-700 px-2 py-0.5 rounded text-white font-bold">{complaint.order_id}</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white font-bold text-xl">&times;</button>
        </div>

        <div className="space-y-4 text-sm overflow-y-auto max-h-[70vh] pr-1">
          <div className="flex justify-between bg-gray-900/50 p-2 rounded border border-gray-700">
            <div>
              <span className="text-gray-400 text-xs block">STATUS</span>
              <span className={`font-bold ${STATUS_COLORS[complaint.status] ?? 'text-gray-300'}`}>{complaint.status}</span>
            </div>
            <div className="text-right">
              <span className="text-gray-400 text-xs block">DATUM PRIJEMA</span>
              <span className="font-mono">{formatDate(complaint.intake_date)}</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase text-gray-400 mb-1 tracking-wider border-b border-gray-700/50 pb-0.5">👤 Podaci o Klijentu</h4>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div><span className="text-gray-500 text-xs block">Ime i Prezime:</span><span className="font-semibold text-white">{complaint.client_name}</span></div>
              <div><span className="text-gray-500 text-xs block">Broj telefona:</span><span className="font-mono text-white">{complaint.phone}</span></div>
              <div className="col-span-2"><span className="text-gray-500 text-xs block">E-mail:</span><span className="text-gray-300">{complaint.email || '-'}</span></div>
              {complaint.address && <div><span className="text-gray-500 text-xs block">Adresa:</span><span className="text-gray-300">{complaint.address}</span></div>}
              {complaint.branch && <div><span className="text-gray-500 text-xs block">Radnja:</span><span className="text-indigo-300 font-semibold">{complaint.branch}</span></div>}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase text-gray-400 mb-1 tracking-wider border-b border-gray-700/50 pb-0.5">🧾 Podaci o Kupovini</h4>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div><span className="text-gray-500 text-xs block">Datum Kupovine:</span><span className="font-mono text-gray-200">{complaint.purchase_date ? formatDate(complaint.purchase_date) : '—'}</span></div>
              <div><span className="text-gray-500 text-xs block">Broj Računa:</span><span className="font-mono text-yellow-300">{complaint.invoice_number || '—'}</span></div>
              <div className="col-span-2"><span className="text-gray-500 text-xs block">Ovlašteni Servis:</span><span className="text-indigo-300 font-semibold">{complaint.authorized_service || '—'}</span></div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase text-gray-400 mb-1 tracking-wider border-b border-gray-700/50 pb-0.5">🎮 Podaci o Uređaju</h4>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div><span className="text-gray-500 text-xs block">Uređaj / Model:</span><span className="font-semibold text-indigo-300">{complaint.device_model}</span></div>
              <div><span className="text-gray-500 text-xs block">Serijski Broj:</span><span className="font-mono text-yellow-400 font-bold">{complaint.serial_number}</span></div>
              {complaint.accessories && <div className="col-span-2"><span className="text-gray-500 text-xs block">Prateća oprema:</span><span className="text-gray-300">{complaint.accessories}</span></div>}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase text-gray-400 mb-1 tracking-wider border-b border-gray-700/50 pb-0.5">📋 Reklamacija</h4>
            <div className="bg-gray-900/40 p-2 rounded border border-orange-700/40">
              <span className="text-orange-400 text-xs font-bold block">⚠️ Opis reklamacije:</span>
              <p className="text-gray-200 text-xs whitespace-pre-wrap mt-0.5">{complaint.complaint_description}</p>
            </div>
            {complaint.intake_note && (
              <div className="bg-gray-900/40 p-2 rounded border border-indigo-700/40">
                <span className="text-indigo-300 text-xs font-bold block">📝 Napomena pri prijemu:</span>
                <p className="text-gray-200 text-xs whitespace-pre-wrap mt-0.5">{complaint.intake_note}</p>
              </div>
            )}
            {complaint.resolution_notes && (
              <div className="bg-gray-900/40 p-2 rounded border border-green-700/40">
                <span className="text-green-400 text-xs font-bold block">🛠️ Rješenje / Napomena:</span>
                <p className="text-gray-200 text-xs whitespace-pre-wrap mt-0.5">{complaint.resolution_notes}</p>
              </div>
            )}
            {isResolved && complaint.resolution_date && (
              <div className="text-xs text-gray-500">Zatvoreno: {formatDate(complaint.resolution_date)}</div>
            )}
            {complaint.status === 'Preuzeto' && complaint.resolution_date && (
              <div className="text-xs text-green-500 font-semibold">📦 Preuzeto: {formatDate(complaint.resolution_date)}</div>
            )}
          </div>

          {isServiser && (
            <div className="bg-gray-900/50 p-2 rounded border border-gray-700/50 space-y-1">
              <h4 className="text-[10px] font-bold uppercase text-gray-500 tracking-wider mb-1">🔒 Interno</h4>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Kreirao:</span>
                <span className="text-gray-300 font-semibold">{createdByName ?? '—'}</span>
              </div>
              {closedByName && (
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Zatvorio:</span>
                  <span className="text-emerald-400 font-semibold">✅ {closedByName}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-gray-700 mt-4">
          <button onClick={onClose} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded font-semibold text-xs text-white transition">Zatvori prozor</button>
        </div>
      </div>
    </div>
  );
};

export default ViewComplaintModal;
