import React, { useState, useEffect } from 'react';
import type { Repair, Profile } from '@/types/types';
import { formatDate } from '@/lib/print';

interface Props {
  repairs: Repair[];
  isServiser: boolean;
  canDelete: boolean;
  profilesMap: Record<string, Profile>;
  onView: (r: Repair) => void;
  onDelete: (id: string) => void;
}

const PAGE_SIZE = 10;

const parseDate = (d: string | null) => {
  if (!d) return new Date(0);
  if (/^\d{4}-\d{2}-\d{2}/.test(d)) return new Date(d);
  const p = d.split('.');
  if (p.length === 3) return new Date(Number(p[2]), Number(p[1]) - 1, Number(p[0]));
  return new Date(d);
};

const BRANCHES = ['Podgorica', 'Nikšić', 'Bar', 'Bijelo Polje', 'Herceg Novi', 'Berane'];

const ArchiveTable: React.FC<Props> = ({ repairs, isServiser, canDelete, profilesMap, onView, onDelete }) => {
  const [query, setQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [page, setPage] = useState(1);

  const archived = repairs
    .filter(r => r.status === 'Preuzeto' || r.status === 'Otkazano')
    .sort((a, b) => {
      const da = parseDate(a.pickup_date || a.intake_date);
      const db = parseDate(b.pickup_date || b.intake_date);
      return db.getTime() - da.getTime();
    });

  const filtered = archived.filter(r => {
    if (branchFilter && r.branch !== branchFilter) return false;
    if (!query.trim()) return true;
    const s = query.toLowerCase();
    return (
      r.client_name.toLowerCase().includes(s) ||
      r.order_id.toLowerCase().includes(s) ||
      r.device_model.toLowerCase().includes(s) ||
      r.serial_number.toLowerCase().includes(s) ||
      r.phone.toLowerCase().includes(s) ||
      (r.branch ?? '').toLowerCase().includes(s)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [query, branchFilter]);

  const cols = isServiser ? 7 : 6;

  return (
    <div className="bg-gray-800 p-5 rounded-xl border border-gray-700 overflow-x-auto shadow-md opacity-75 hover:opacity-100 transition">
      <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
        <h2 className="text-base font-bold text-gray-400 flex items-center gap-2">📦 3. Preuzeti Uređaji &amp; Arhiva (Sortirano po datumu preuzimanja)</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={branchFilter}
            onChange={e => setBranchFilter(e.target.value)}
            className="text-xs bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white focus:outline-none focus:border-gray-400"
          >
            <option value="">🏢 Sve radnje</option>
            {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="🔍 Pretraži..."
            className="text-xs bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white placeholder-gray-500 focus:outline-none focus:border-gray-400 w-44"
          />
          {(query.trim() || branchFilter) && (
            <span className="text-[10px] text-gray-400 whitespace-nowrap">{filtered.length} / {archived.length}</span>
          )}
        </div>
      </div>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-700 text-gray-400 text-xs uppercase">
            <th className="p-2 w-6">#</th>
            <th className="p-2">Nalog / Datum</th>
            <th className="p-2">Klijent / Uređaj</th>
            <th className="p-2">Istorija rada</th>
            <th className="p-2">Status</th>
            {isServiser && <th className="p-2">Finansije (Interno)</th>}
            <th className="p-2 text-right">Akcije</th>
          </tr>
        </thead>
        <tbody className="text-xs divide-y divide-gray-700 text-gray-400">
          {archived.length === 0 && (
            <tr><td colSpan={cols} className="p-4 text-center text-gray-500">Arhiva je prazna</td></tr>
          )}
          {filtered.length === 0 && archived.length > 0 && (
            <tr><td colSpan={cols} className="p-4 text-center text-gray-500">Nema rezultata za "{query}"</td></tr>
          )}
          {paginated.map((r, i) => {
            const displayDate = r.pickup_date
              ? `${formatDate(r.intake_date)} -> 📦 ${formatDate(r.pickup_date)}`
              : formatDate(r.intake_date);
            return (
              <tr key={r.id} className="hover:bg-gray-800/50 transition">
                <td className="p-2 text-gray-500 font-mono text-[10px]">{(page - 1) * PAGE_SIZE + i + 1}</td>
                <td className="p-2 font-mono text-gray-400 font-bold">
                  {r.order_id}<br />
                  <span className="text-[10px] text-gray-500">{displayDate}</span>
                </td>
                <td className="p-2">
                  <strong>{r.client_name}</strong><br />
                  <span className="text-[11px] text-gray-400 font-mono">{r.phone}</span><br />
                  <span className="text-indigo-400 font-semibold">{r.device_model}</span>
                  {r.branch && <><br /><span className="text-[10px] text-yellow-500">🏢 {r.branch}</span></>}
                </td>
                <td className="p-2">
                  Kvar: {r.fault_description}<br />
                  <span className="text-gray-500">Urađeno: {r.work_notes || '-'}</span><br />
                  {isServiser && r.closed_by && (
                    <span className="text-emerald-400/80 text-[10px]">✅ Završio: {profilesMap[r.closed_by]?.full_name ?? '—'}</span>
                  )}
                </td>
                <td className="p-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] ${r.status === 'Preuzeto' ? 'bg-gray-700 text-green-300' : 'bg-red-950 text-red-400'}`}>
                    {r.status === 'Preuzeto' ? '📦 Preuzeto' : '🔴 Otkazano'}
                  </span>
                </td>
                {isServiser && (
                  <td className="p-2 text-xs">
                    <span className="text-gray-400 block">Kupac: <strong className={r.status === 'Preuzeto' ? 'text-gray-200' : 'line-through text-gray-600'}>{Number(r.customer_price).toFixed(2)} €</strong></span>
                    <span className="text-amber-500/80 block">Dijelovi: <strong>{Number(r.parts_cost).toFixed(2)} €</strong></span>
                  </td>
                )}
                <td className="p-2 text-right space-x-1 whitespace-nowrap">
                  <button onClick={() => onView(r)} className="bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded text-[10px]">👁️ Pregled</button>
                  {canDelete && (
                    <button onClick={() => onDelete(r.id)} className="text-red-500 hover:text-red-400 font-bold px-2 py-1 text-[11px]">🗑️</button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-700">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="text-[11px] px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded disabled:opacity-40 disabled:cursor-not-allowed"
          >← Prethodna</button>
          <span className="text-[11px] text-gray-400">Stranica {page} od {totalPages} <span className="text-gray-600">({filtered.length} naloga)</span></span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="text-[11px] px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded disabled:opacity-40 disabled:cursor-not-allowed"
          >Sljedeća →</button>
        </div>
      )}
    </div>
  );
};

export default ArchiveTable;
