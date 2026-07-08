import React, { useState } from 'react';
import type { Repair, RepairStatus } from '@/types/types';
import { printRevers } from '@/lib/print';

interface Props {
  isServiser: boolean;
  userId: string;
  onSubmit: (payload: Omit<Repair, 'id' | 'order_id' | 'created_at'>) => Promise<Repair | null>;
}

const EMPTY = {
  ime: '', telefon: '', email: '', model: '', sn: '', kvar: '',
  status: 'Dijagnostika' as RepairStatus,
  branch: '', address: '', intake_note: '', accessories: '',
};


const NewRepairForm: React.FC<Props> = ({ userId, onSubmit }) => {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const nowISO = new Date().toISOString();
    const repairData: Omit<Repair, 'id' | 'order_id' | 'created_at'> = {
      created_by: userId, pickup_date: null, closed_by: null, picked_up_by: null,
      client_name: form.ime, phone: form.telefon, email: form.email || null,
      device_model: form.model, serial_number: form.sn, fault_description: form.kvar,
      work_notes: null, parts_cost: 0, customer_price: 0,
      status: form.status, intake_date: nowISO,
      branch: form.branch,
      address: form.address || '',
      intake_note: form.intake_note || null,
      accessories: form.accessories || null,
    };
    const created = await onSubmit(repairData);
    if (created) {
      setForm(EMPTY);
      await printRevers(created);
    }
    setLoading(false);
  };

  return (
    <div className="bg-gray-800 p-5 rounded-xl border border-gray-700 h-fit shadow-md">
      <h2 className="text-lg font-semibold text-indigo-400 mb-4">➕ Novi Servisni Nalog</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Ime i Prezime Klijenta *</label>
          <input type="text" value={form.ime} onChange={set('ime')} required className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Broj Telefona *</label>
            <input type="text" value={form.telefon} onChange={set('telefon')} placeholder="06X/XXX-XXX" required className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">E-mail (Opciono)</label>
            <input type="email" value={form.email} onChange={set('email')} placeholder="ime@mail.com" className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Uređaj / Model *</label>
            <input type="text" value={form.model} onChange={set('model')} placeholder="Npr. PS5 Slim" required className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Serijski Broj (SN) *</label>
            <input type="text" value={form.sn} onChange={set('sn')} placeholder="OBAVEZAN UNOS" required className="w-full bg-gray-700 border border-indigo-500/50 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500 font-mono" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Radnja</label>
            <input type="text" value={form.branch} onChange={set('branch')} placeholder="Naziv radnje..." className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Adresa Klijenta</label>
            <input type="text" value={form.address} onChange={set('address')} placeholder="Ul. i broj" className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Prateća Oprema</label>
          <input type="text" value={form.accessories} onChange={set('accessories')} placeholder="Npr. kabl, kontroler, kutija, punjač..." className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Prijavljeni Kvar *</label>
          <textarea value={form.kvar} onChange={set('kvar')} rows={2} placeholder="Opis problema..." required className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Napomena (Interna)</label>
          <textarea value={form.intake_note} onChange={set('intake_note')} rows={2} placeholder="Interna napomena..." className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Početni Status</label>
          <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as RepairStatus }))} className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-indigo-500">
            <option value="Dijagnostika">🔍 Dijagnostika</option>
            <option value="U radu">🟡 U radu</option>
            <option value="Čeka se dio">🟠 Čeka se dio</option>
          </select>
        </div>
        <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 font-bold py-2 rounded transition shadow-md disabled:opacity-60">
          {loading ? 'Sačuvavanje...' : 'Dodaj Nalog & Štampaj Revers'}
        </button>
      </form>
    </div>
  );
};

export default NewRepairForm;
