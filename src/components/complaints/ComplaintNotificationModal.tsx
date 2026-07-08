import React from 'react';
import type { Complaint } from '@/types/types';
import { toast } from 'sonner';

interface Props {
  complaint: Complaint | null;
  onClose: () => void;
}

const ComplaintNotificationModal: React.FC<Props> = ({ complaint, onClose }) => {
  if (!complaint) return null;

  const statusLabel = 'riješena';

  const smsText = `Poštovani/a ${complaint.client_name}, Vaša reklamacija za uređaj ${complaint.device_model} (nalog ${complaint.order_id}) je ${statusLabel}. ${complaint.resolution_notes ? 'Napomena: ' + complaint.resolution_notes + '. ' : ''}Molimo Vas da se javite radi preuzimanja uređaja. PC Gamer`;

  const emailText = `Poštovani/a ${complaint.client_name},\n\nObavještavamo Vas da je Vaša reklamacija za uređaj ${complaint.device_model} sa serijskim brojem ${complaint.serial_number} (nalog ${complaint.order_id}) ${statusLabel}.\n\n${complaint.resolution_notes ? 'Rješenje / Napomena:\n' + complaint.resolution_notes + '\n\n' : ''}Molimo Vas da se javite radi preuzimanja uređaja.\n\nSrdačno,\nPC Gamer`;

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => toast.success(`${label} kopiran`));
  };

  const smsHref = `sms:${complaint.phone}?body=${encodeURIComponent(smsText)}`;
  const emailHref = `mailto:${complaint.email || ''}?subject=${encodeURIComponent(`Reklamacija obrađena - ${complaint.order_id}`)}&body=${encodeURIComponent(emailText)}`;

  const statusColor = 'text-blue-400';

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl max-w-lg w-full shadow-2xl">
        <div className="flex justify-between items-center border-b border-gray-700 pb-3 mb-4">
          <div>
            <h3 className="text-lg font-bold text-yellow-400 flex items-center gap-2">📱 Obavještenje o Reklamaciji</h3>
            <span className="text-xs text-gray-400">{complaint.order_id} — <span className={`font-bold ${statusColor}`}>{complaint.status}</span></span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white font-bold text-xl">&times;</button>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold uppercase text-gray-400">💬 Generisani SMS</label>
              <button onClick={() => copy(smsText, 'SMS')} className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">📋 Kopiraj SMS</button>
            </div>
            <textarea readOnly rows={3} value={smsText}
              className="w-full bg-gray-900 border border-gray-700 rounded p-2.5 text-xs font-mono text-gray-200 focus:outline-none resize-none" />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold uppercase text-gray-400">📧 Generisani Email</label>
              <button onClick={() => copy(emailText, 'Email')} className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">📋 Kopiraj Email</button>
            </div>
            <textarea readOnly rows={6} value={emailText}
              className="w-full bg-gray-900 border border-gray-700 rounded p-2.5 text-xs font-sans text-gray-200 focus:outline-none resize-none" />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-gray-700 mt-5">
          <a href={smsHref} className="px-3 py-2 bg-blue-600 hover:bg-blue-500 rounded font-semibold text-xs text-white transition">💬 Direktni SMS</a>
          <a href={emailHref} className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 rounded font-semibold text-xs text-white transition">📧 Direktni Email</a>
          <button onClick={onClose} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded font-semibold text-xs text-gray-300 transition">Zatvori</button>
        </div>
      </div>
    </div>
  );
};

export default ComplaintNotificationModal;
