import React, { useState } from 'react';
import type { Complaint } from '@/types/types';

interface Props {
  userId: string;
  onSubmit: (payload: Omit<Complaint, 'id' | 'order_id' | 'created_at'>) => Promise<Complaint | null>;
}

const EMPTY = {
  ime: '', telefon: '', email: '', model: '', sn: '',
  opis: '', branch: '', address: '', intake_note: '', accessories: '',
  purchase_date: '', invoice_number: '', authorized_service: '',
};

const NewComplaintForm: React.FC<Props> = ({ userId, onSubmit }) => {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof EMPTY) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const nowISO = new Date().toISOString();
    const payload: Omit<Complaint, 'id' | 'order_id' | 'created_at'> = {
      created_by: userId,
      closed_by: null,
      client_name: form.ime,
      phone: form.telefon,
      email: form.email || null,
      device_model: form.model,
      serial_number: form.sn,
      complaint_description: form.opis,
      resolution_notes: null,
      status: 'Nova',
      intake_date: nowISO,
      resolution_date: null,
      branch: form.branch,
      address: form.address,
      intake_note: form.intake_note || null,
      accessories: form.accessories || null,
      purchase_date: form.purchase_date || null,
      invoice_number: form.invoice_number || null,
      authorized_service: form.authorized_service || null,
    };
    const created = await onSubmit(payload);
    if (created) setForm(EMPTY);
    setLoading(false);
  };

  return (
    <div className="bg-gray-800 p-5 rounded-xl border border-orange-600/30 h-fit shadow-md">
      <h2 className="text-lg font-semibold text-orange-400 mb-4">📋 Nova Reklamacija</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Ime i Prezime Klijenta *</label>
          <input type="text" value={form.ime} onChange={set('ime')} required
            className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Broj Telefona *</label>
            <input type="text" value={form.telefon} onChange={set('telefon')} placeholder="06X/XXX-XXX" required
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">E-mail (Opciono)</label>
            <input type="email" value={form.email} onChange={set('email')} placeholder="ime@mail.com"
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Uređaj / Model *</label>
            <input type="text" value={form.model} onChange={set('model')} placeholder="Npr. PS5 Slim" required
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Serijski Broj (SN) *</label>
            <input type="text" value={form.sn} onChange={set('sn')} placeholder="OBAVEZAN UNOS" required
              className="w-full bg-gray-700 border border-orange-500/50 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500 font-mono" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Radnja</label>
            <input type="text" value={form.branch} onChange={set('branch')} placeholder="Naziv radnje..."
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Adresa Klijenta</label>
            <input type="text" value={form.address} onChange={set('address')} placeholder="Ul. i broj"
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Prateća Oprema</label>
          <input type="text" value={form.accessories} onChange={set('accessories')} placeholder="Npr. kabl, kontroler, kutija, punjač..."
            className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Opis Reklamacije *</label>
          <textarea value={form.opis} onChange={set('opis')} rows={3} placeholder="Detaljno opišite reklamaciju..." required
            className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Napomena (Interna)</label>
          <textarea value={form.intake_note} onChange={set('intake_note')} rows={2} placeholder="Interna napomena..."
            className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Datum Kupovine</label>
            <input type="date" value={form.purchase_date} onChange={set('purchase_date')}
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Broj Računa</label>
            <input type="text" value={form.invoice_number} onChange={set('invoice_number')} placeholder="Npr. R-2024-00123"
              className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500 font-mono" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase text-gray-400 mb-1">Ovlašteni Servis</label>
          <input type="text" value={form.authorized_service} onChange={set('authorized_service')} placeholder="Naziv ovlaštenog servisa..."
            className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white focus:outline-none focus:border-orange-500" />
        </div>
        <button type="submit" disabled={loading}
          className="w-full bg-orange-600 hover:bg-orange-500 font-bold py-2 rounded transition shadow-md disabled:opacity-60">
          {loading ? 'Sačuvavanje...' : 'Dodaj Reklamaciju'}
        </button>
      </form>
    </div>
  );
};

export default NewComplaintForm;
