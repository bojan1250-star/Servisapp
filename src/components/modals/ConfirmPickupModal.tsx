import React from 'react';
import type { Repair } from '@/types/types';

interface Props {
  repair: Repair | null;
  onClose: () => void;
  onConfirm: (repairId: string) => void;
}

const ConfirmPickupModal: React.FC<Props> = ({ repair, onClose, onConfirm }) => {
  if (!repair) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-gray-700 p-6 rounded-xl max-w-sm w-full shadow-2xl text-center">
        <div className="text-emerald-400 text-4xl mb-2">📦</div>
        <h3 className="text-lg font-bold text-gray-100 mb-2">Potvrda Isporuke Uređaja</h3>
        <p className="text-xs text-gray-400 mb-6">
          Da li ste sigurni da je klijent preuzeo uređaj pod nalogom{' '}
          <span className="font-mono text-indigo-400 font-bold bg-gray-900 px-1.5 py-0.5 rounded">{repair.order_id}</span>{' '}
          i da je račun uredno naplaćen?
        </p>
        <div className="flex justify-center gap-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded font-semibold text-xs text-gray-300 transition">
            Odustani
          </button>
          <button onClick={() => onConfirm(repair.id)} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded font-semibold text-xs text-white transition shadow-md font-bold">
            Da, preuzeto je
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmPickupModal;
