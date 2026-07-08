import React, { useState, useEffect } from 'react';
import type { Repair, Part } from '@/types/types';

interface UsedPart {
  part_id: string;
  quantity_used: number;
  unit_cost_snap: number;
  installation_price: number;
}

interface Props {
  repair: Repair | null;
  parts: Part[];
  onClose: () => void;
  onSubmit: (
    id: string,
    workNotes: string,
    partsCost: number,
    customerPrice: number,
    usedParts: UsedPart[],
  ) => Promise<void>;
}

const CloseOrderModal: React.FC<Props> = ({ repair, parts, onClose, onSubmit }) => {
  const [workNotes, setWorkNotes] = useState('');
  const [customerPrice, setCustomerPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [usedParts, setUsedParts] = useState<UsedPart[]>([]);
  const [selPartId, setSelPartId] = useState('');
  const [selQty, setSelQty] = useState(1);

  useEffect(() => {
    if (repair) {
      setWorkNotes(repair.work_notes && repair.work_notes !== '-' ? repair.work_notes : '');
      setCustomerPrice(Number(repair.customer_price) > 0 ? String(repair.customer_price) : '');
      setUsedParts([]);
      setSelPartId('');
      setSelQty(1);
    }
  }, [repair]);

  if (!repair) return null;

  const partsCostTotal = usedParts.reduce((s, p) => s + p.unit_cost_snap * p.quantity_used, 0);
  const installTotal   = usedParts.reduce((s, p) => s + p.installation_price * p.quantity_used, 0);

  const addPart = () => {
    const part = parts.find(p => p.id === selPartId);
    if (!part || selQty < 1) return;
    if (selQty > part.quantity) {
      alert(`Nedovoljno na stanju! Dostupno: ${part.quantity} kom`);
      return;
    }
    const exists = usedParts.find(up => up.part_id === selPartId);
    if (exists) {
      setUsedParts(prev => prev.map(up =>
        up.part_id === selPartId
          ? { ...up, quantity_used: up.quantity_used + selQty }
          : up,
      ));
    } else {
      setUsedParts(prev => [...prev, {
        part_id: selPartId,
        quantity_used: selQty,
        unit_cost_snap: Number(part.purchase_cost),
        installation_price: Number(part.installation_price),
      }]);
    }
    setSelPartId('');
    setSelQty(1);
  };

  const removeUsed = (part_id: string) =>
    setUsedParts(prev => prev.filter(up => up.part_id !== part_id));

  const updateInstPrice = (part_id: string, val: number) =>
    setUsedParts(prev => prev.map(up => up.part_id === part_id ? { ...up, installation_price: val } : up));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await onSubmit(
      repair.id,
      workNotes,
      partsCostTotal,
      Number(customerPrice) || 0,
      usedParts,
    );
    setLoading(false);
  };

  const availableParts = parts.filter(p => p.quantity > 0);

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-gray-700 rounded-xl w-full max-w-lg shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="flex justify-between items-center px-5 py-4 border-b border-gray-700">
          <h3 className="text-base font-bold text-green-400 flex items-center gap-2">🟢 Završavanje Popravke</h3>
          <span className="text-xs font-mono bg-gray-700 px-2 py-1 rounded text-gray-300">{repair.order_id}</span>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Work notes */}
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Šta je urađeno *</label>
            <textarea rows={3} value={workNotes} onChange={e => setWorkNotes(e.target.value)}
              placeholder="Npr. Zamijenjen analogni stick, nova termalna pasta..."
              required
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-green-500 resize-none text-sm"
            />
          </div>

          {/* ── Parts used section ───────────────────────────────────── */}
          <div className="bg-gray-700/40 rounded-lg p-3 border border-gray-600 space-y-3">
            <p className="text-xs font-bold uppercase text-indigo-300">🔧 Ugrađeni dijelovi (opciono)</p>

            {/* add part row */}
            <div className="flex gap-2 items-end flex-wrap">
              <div className="flex-1 min-w-[160px]">
                <label className="block text-[10px] text-gray-500 uppercase mb-1">Dio</label>
                <select value={selPartId} onChange={e => setSelPartId(e.target.value)}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500">
                  <option value="">-- Odaberi --</option>
                  {availableParts.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.platform_revision}) [stanje: {p.quantity}]
                    </option>
                  ))}
                </select>
              </div>
              <div className="w-20">
                <label className="block text-[10px] text-gray-500 uppercase mb-1">Kom</label>
                <input type="number" min={1} value={selQty} onChange={e => setSelQty(Number(e.target.value))}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500" />
              </div>
              <button type="button" onClick={addPart} disabled={!selPartId}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded text-xs font-bold disabled:opacity-40 transition">
                + Dodaj
              </button>
            </div>

            {/* used parts list */}
            {usedParts.length > 0 && (
              <div className="space-y-2">
                {usedParts.map(up => {
                  const p = parts.find(x => x.id === up.part_id);
                  return (
                    <div key={up.part_id} className="bg-gray-800 rounded p-2 flex items-center gap-2 flex-wrap border border-gray-600">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-200 truncate">{p?.name} <span className="text-gray-500">({p?.platform_revision})</span></p>
                        <p className="text-[10px] text-gray-500">
                          {up.quantity_used} kom × nabavna {up.unit_cost_snap.toFixed(2)} € = <span className="text-amber-400 font-semibold">{(up.unit_cost_snap * up.quantity_used).toFixed(2)} €</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <label className="text-[10px] text-emerald-400 font-bold">Cijena ugradnje €:</label>
                        <input type="number" step="0.01" min={0}
                          value={up.installation_price}
                          onChange={e => updateInstPrice(up.part_id, Number(e.target.value))}
                          className="w-20 bg-gray-700 border border-emerald-700/50 rounded px-2 py-1 text-sm text-white focus:outline-none focus:border-emerald-500 font-bold" />
                      </div>
                      <button type="button" onClick={() => removeUsed(up.part_id)}
                        className="text-red-400 hover:text-red-300 text-xs px-1.5 py-1 bg-red-950/40 rounded">✕</button>
                    </div>
                  );
                })}
                {/* totals */}
                <div className="bg-gray-700/60 rounded p-2 text-xs space-y-1 border border-gray-600">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Nabavni trošak dijelova:</span>
                    <span className="text-amber-400 font-bold">{partsCostTotal.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Zbir cijena ugradnje:</span>
                    <span className="text-emerald-400 font-bold">{installTotal.toFixed(2)} €</span>
                  </div>
                </div>
              </div>
            )}
            {usedParts.length === 0 && (
              <p className="text-[11px] text-gray-600 italic">Nisu dodati ugradeni dijelovi</p>
            )}
          </div>

          {/* Prices */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-amber-400 mb-1">Trošak dijelova (€) — AUTO</label>
              <div className="w-full bg-gray-700/50 border border-amber-600/30 rounded px-3 py-2 text-amber-300 font-bold text-lg">
                {partsCostTotal.toFixed(2)} €
              </div>
              <p className="text-[10px] text-gray-600 mt-0.5">Automatski iz ugrađenih dijelova</p>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-green-400 mb-1">Konačna cijena za kupca (€) *</label>
              <input type="number" step="0.01" min={0}
                value={customerPrice}
                onChange={e => setCustomerPrice(e.target.value)}
                placeholder={installTotal > 0 ? installTotal.toFixed(2) : '0.00'}
                required
                className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-green-500 text-lg font-bold"
              />
              {installTotal > 0 && (
                <button type="button" onClick={() => setCustomerPrice(installTotal.toFixed(2))}
                  className="text-[10px] text-emerald-400 hover:text-emerald-300 mt-0.5 underline">
                  Preuzmi zbir ugradnje ({installTotal.toFixed(2)} €)
                </button>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded font-semibold text-sm transition">Odustani</button>
            <button type="submit" disabled={loading}
              className="px-5 py-2 bg-green-600 hover:bg-green-500 rounded font-bold text-sm text-white transition shadow-md disabled:opacity-60">
              {loading ? 'Čuvanje...' : 'Završi popravku'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CloseOrderModal;
