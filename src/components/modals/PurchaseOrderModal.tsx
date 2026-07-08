import React, { useState, useEffect } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    part_id: null;
    part_description: string;
    platform_revision: string;
    shelf_location: string;
    installation_price: number;
    supplier: string;
    order_date: string;
    quantity: number;
    base_price: number;
    vat_rate: number;
    customs_amount: number;
    notes: string | null;
    created_by: string | null;
  }) => Promise<void>;
  createdBy: string | null;
}

const EMPTY = {
  part_description: '',
  platform_revision: '',
  shelf_location: '',
  installation_price: '',
  supplier: 'AliExpress',
  order_date: new Date().toISOString().slice(0, 10),
  quantity: '',
  base_price: '',
  vat_rate: '21',
  customs_amount: '0',
  notes: '',
};

const PurchaseOrderModal: React.FC<Props> = ({ open, onClose, onSubmit, createdBy }) => {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (open) setForm(EMPTY); }, [open]);

  if (!open) return null;

  const qty     = Number(form.quantity) || 0;
  const base    = Number(form.base_price) || 0;
  const vat     = Number(form.vat_rate) || 0;
  const customs = Number(form.customs_amount) || 0;

  const vatAmount = base * (vat / 100);
  const totalCost = base + vatAmount + customs;
  const unitCost  = qty > 0 ? totalCost / qty : 0;

  const setStr = (k: keyof typeof EMPTY) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.part_description.trim()) return;
    setLoading(true);
    try {
      await onSubmit({
        part_id: null,
        part_description: form.part_description.trim(),
        platform_revision: form.platform_revision.trim(),
        shelf_location: form.shelf_location.trim(),
        installation_price: Number(form.installation_price) || 0,
        supplier: form.supplier,
        order_date: form.order_date,
        quantity: qty,
        base_price: base,
        vat_rate: vat,
        customs_amount: customs,
        notes: form.notes || null,
        created_by: createdBy,
      });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const row = (label: string, val: string, cls = 'text-gray-200') => (
    <div className="flex justify-between text-sm">
      <span className="text-gray-400">{label}</span>
      <span className={`font-semibold ${cls}`}>{val}</span>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-gray-600 rounded-xl w-full max-w-lg shadow-2xl overflow-y-auto max-h-[90vh]">
        <div className="flex justify-between items-center px-5 py-4 border-b border-gray-700">
          <h3 className="text-base font-bold text-emerald-400 flex items-center gap-2">
            📦 Dodaj Dio na Stanje
          </h3>
          <button onClick={onClose} className="text-gray-500 hover:text-white text-sm px-2 py-1 bg-gray-700 rounded">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">

          {/* ── Dio info (za magacin) ────────────────────────── */}
          <div className="bg-gray-700/40 rounded-lg p-3 border border-gray-600 space-y-3">
            <p className="text-[10px] font-bold uppercase text-emerald-400">📋 Podaci o dijelu (automatski ide u Magacin)</p>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Naziv dijela *</label>
              <input
                type="text"
                value={form.part_description}
                onChange={setStr('part_description')}
                required
                placeholder="Npr. Analogni stick PS5 DualSense"
                className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Platforma / Revizija</label>
                <input
                  type="text"
                  value={form.platform_revision}
                  onChange={setStr('platform_revision')}
                  placeholder="Npr. PS5 BDM-010 / PS4"
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Lokacija (Polica)</label>
                <input
                  type="text"
                  value={form.shelf_location}
                  onChange={setStr('shelf_location')}
                  placeholder="Npr. A1"
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-emerald-400 mb-1">Cijena ugradnje (€) — podrazumijevana</label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={form.installation_price}
                onChange={setStr('installation_price')}
                placeholder="Npr. 20.00 za PS5 / 15.00 za PS4"
                className="w-full bg-gray-700 border border-emerald-700/40 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-bold"
              />
              <p className="text-[10px] text-gray-500 mt-0.5">Može se promijeniti po nalogu pri završetku popravke</p>
            </div>
          </div>

          {/* ── Narudžbina info ──────────────────────────────── */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Dobavljač</label>
              <input type="text" value={form.supplier} onChange={setStr('supplier')} required
                className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Datum narudžbine</label>
              <input type="date" value={form.order_date} onChange={setStr('order_date')} required
                className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Količina (kom) *</label>
              <input type="number" min={1} value={form.quantity} onChange={setStr('quantity')} required placeholder="npr. 400"
                className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-bold text-lg" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Ukupna faktura (€) *</label>
              <input type="number" step="0.01" min={0} value={form.base_price} onChange={setStr('base_price')} required placeholder="npr. 161.00"
                className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500 font-bold text-lg" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-amber-400 mb-1">PDV (%)</label>
              <input type="number" step="0.01" min={0} max={100} value={form.vat_rate} onChange={setStr('vat_rate')} placeholder="21"
                className="w-full bg-gray-700 border border-amber-600/40 rounded px-3 py-2 text-white focus:outline-none focus:border-amber-500" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-amber-400 mb-1">Carina (€ ukupno)</label>
              <input type="number" step="0.01" min={0} value={form.customs_amount} onChange={setStr('customs_amount')} placeholder="0.00"
                className="w-full bg-gray-700 border border-amber-600/40 rounded px-3 py-2 text-white focus:outline-none focus:border-amber-500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Napomena</label>
            <textarea value={form.notes} onChange={setStr('notes')} rows={2} placeholder="Npr. Tracking broj, broj paketa..."
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-emerald-500 resize-none text-sm" />
          </div>

          {/* Cost breakdown */}
          {qty > 0 && base > 0 && (
            <div className="bg-gray-700/60 rounded-lg p-4 space-y-1.5 border border-gray-600">
              <p className="text-xs font-bold uppercase text-emerald-400 mb-2">📊 Kalkulacija cijene po komadu</p>
              {row('Faktura (bez PDV):', `${base.toFixed(2)} €`)}
              {row(`PDV (${vat}%):`, `${vatAmount.toFixed(2)} €`, 'text-amber-300')}
              {row('Carina:', `${customs.toFixed(2)} €`, 'text-amber-300')}
              <div className="border-t border-gray-600 pt-1.5">
                {row('Ukupni trošak:', `${totalCost.toFixed(2)} €`, 'text-white')}
              </div>
              <div className="bg-emerald-900/40 rounded p-2 text-center mt-2 border border-emerald-700/40">
                <p className="text-[10px] text-gray-400 uppercase">Nabavna cijena / kom → upisuje se u Magacin</p>
                <p className="text-2xl font-bold text-emerald-300">{unitCost.toFixed(4)} €</p>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded font-semibold text-sm transition">
              Odustani
            </button>
            <button type="submit" disabled={loading || qty === 0 || base === 0 || !form.part_description.trim()}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 rounded font-bold text-sm text-white transition shadow-md disabled:opacity-50">
              {loading ? 'Snimanje...' : `Dodaj u magacin (+${qty} kom)`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


export default PurchaseOrderModal;

