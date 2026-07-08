import React, { useState, useEffect } from 'react';
import type { Complaint, Profile } from '@/types/types';
import { formatDate, printComplaintRevers } from '@/lib/print';

interface Props {
  complaints: Complaint[];
  isServiser: boolean;
  canManage: boolean;
  canDelete: boolean;
  profilesMap: Record<string, Profile>;
  onView: (c: Complaint) => void;
  onDelete: (id: string) => void;
}

const PAGE_SIZE = 10;

const parseDate = (d: string | null) => {
  if (!d) return new Date(0);
  return new Date(d);
};

const match = (c: Complaint, q: string) => {
  const s = q.toLowerCase();
  return (
    c.client_name.toLowerCase().includes(s) ||
    c.order_id.toLowerCase().includes(s) ||
    c.device_model.toLowerCase().includes(s) ||
    c.serial_number.toLowerCase().includes(s) ||
    c.phone.toLowerCase().includes(s) ||
    (c.branch ?? '').toLowerCase().includes(s)
  );
};

const STATUS_COLORS: Record<string, string> = {
  'Preuzeto': 'text-gray-400',
  'Riješena': 'text-blue-400',
};

const ArchiveComplaintsTable: React.FC<Props> = ({ complaints, isServiser, canManage, canDelete, profilesMap, onView, onDelete }) => {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const archived = complaints
    .filter(c => c.status === 'Preuzeto')
    .sort((a, b) => parseDate(b.resolution_date || b.intake_date).getTime() - parseDate(a.resolution_date || a.intake_date).getTime());

  const filtered = query.trim() ? archived.filter(c => match(c, query)) : archived;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [query]);

  const cols = canManage ? 5 : 4;

  return (
    <div className="bg-gray-800 p-5 rounded-xl border border-gray-700 overflow-x-auto shadow-md opacity-75 hover:opacity-100 transition">
      <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
        <h2 className="text-base font-bold text-gray-400 flex items-center gap-2">📦 3. Arhiva Reklamacija (Preuzete &amp; Riješene)</h2>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="🔍 Pretraži..."
            className="text-xs bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white placeholder-gray-500 focus:outline-none focus:border-gray-400 w-44"
          />
          {query.trim() && (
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
            <th className="p-2">Ishod</th>
            {canManage && <th className="p-2 text-right">Akcije</th>}
          </tr>
        </thead>
        <tbody className="text-xs divide-y divide-gray-700 text-gray-400">
          {archived.length === 0 && (
            <tr><td colSpan={cols} className="p-4 text-center text-gray-500">Arhiva je prazna</td></tr>
          )}
          {filtered.length === 0 && archived.length > 0 && (
            <tr><td colSpan={cols} className="p-4 text-center text-gray-500">Nema rezultata za "{query}"</td></tr>
          )}
          {visible.map((c, i) => {
            const closedByName = c.closed_by ? (profilesMap[c.closed_by]?.full_name ?? '—') : null;
            return (
              <tr key={c.id} className="hover:bg-gray-800/50 transition">
                <td className="p-2 text-gray-500 font-mono text-[10px]">{(page - 1) * PAGE_SIZE + i + 1}</td>
                <td className="p-2 font-mono text-gray-400 font-bold">
                  {c.order_id}<br />
                  <span className="text-[10px] text-gray-500">{formatDate(c.intake_date)}</span>
                  {c.resolution_date && (
                    <><br /><span className="text-[10px] text-gray-600">→ 📦 {formatDate(c.resolution_date)}</span></>
                  )}
                </td>
                <td className="p-2">
                  <strong>{c.client_name}</strong><br />
                  <span className="text-[11px] text-gray-400 font-mono">{c.phone}</span><br />
                  <span className="text-indigo-400 font-semibold">{c.device_model}</span>
                  {c.branch && <><br /><span className="text-[10px] text-yellow-500">🏢 {c.branch}</span></>}
                </td>
                <td className="p-2">
                  <span className={`font-bold text-xs ${STATUS_COLORS[c.status] ?? 'text-gray-400'}`}>{c.status}</span>
                  {c.resolution_notes && (
                    <><br /><span className="text-[10px] text-gray-500 line-clamp-2">{c.resolution_notes}</span></>
                  )}
                  {canManage && closedByName && (
                    <><br /><span className="text-[10px] text-emerald-500">✅ {closedByName}</span></>
                  )}
                </td>
                {canManage && (
                  <td className="p-2 text-right whitespace-nowrap space-x-1">
                    <button onClick={() => printComplaintRevers(c)} className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-2 py-1 rounded text-[10px]">🖨️ Revers</button>
                    <button onClick={() => onView(c)} className="bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 px-2 py-1 rounded text-[10px]">👁️</button>
                    {canDelete && <button onClick={() => onDelete(c.id)} className="bg-red-900/60 hover:bg-red-800 text-red-300 px-2 py-1 rounded text-[10px]">🗑️</button>}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-700">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="text-[11px] px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded disabled:opacity-40">← Prethodna</button>
          <span className="text-[11px] text-gray-400">Stranica {page} od {totalPages} <span className="text-gray-600">({filtered.length} naloga)</span></span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="text-[11px] px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded disabled:opacity-40">Sljedeća →</button>
        </div>
      )}
    </div>
  );
};

export default ArchiveComplaintsTable;
