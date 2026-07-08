import React, { useState, useEffect } from 'react';
import type { Complaint } from '@/types/types';
import { formatDate, printComplaintRevers } from '@/lib/print';

interface Props {
  complaints: Complaint[];
  isServiser: boolean;
  canManage: boolean;
  onPickup: (c: Complaint) => void;
  onView: (c: Complaint) => void;
}

const PAGE_SIZE = 10;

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
  'Čeka se dio':          'text-yellow-400',
  'Čeka se dostava':      'text-orange-400',
  'Čeka se knjižno':      'text-purple-400',
  'Riješena':             'text-blue-400',
  'Odobrena zamjena':     'text-cyan-400',
  'Odradjena popravka':   'text-green-400',
  'Odobren povrat novca': 'text-pink-400',
};

const OUTCOME_STATUSES = ['Riješena', 'Odobrena zamjena', 'Odradjena popravka', 'Odobren povrat novca'] as const;

const FinishedComplaintsTable: React.FC<Props> = ({ complaints, isServiser, canManage, onPickup, onView }) => {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const finished = complaints
    .filter(c => (OUTCOME_STATUSES as readonly string[]).includes(c.status))
    .slice()
    .reverse();

  const filtered = query.trim() ? finished.filter(c => match(c, query)) : finished;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [query]);

  const cols = canManage ? 5 : 4;

  return (
    <div className="bg-gray-800 p-5 rounded-xl border border-yellow-600/30 overflow-x-auto shadow-md">
      <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
        <h2 className="text-base font-bold text-yellow-400 flex items-center gap-2">🟡 2. Riješene Reklamacije (Čeka se klijent)</h2>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="🔍 Pretraži..."
            className="text-xs bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500 w-44"
          />
          {query.trim() && (
            <span className="text-[10px] text-gray-400 whitespace-nowrap">{filtered.length} / {finished.length}</span>
          )}
        </div>
      </div>

      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-700 text-gray-400 text-xs uppercase">
            <th className="p-2 w-6">#</th>
            <th className="p-2">Nalog</th>
            <th className="p-2">Klijent / Uređaj</th>
            <th className="p-2">Rješenje</th>
            {canManage && <th className="p-2 text-right">Preuzimanje</th>}
          </tr>
        </thead>
        <tbody className="text-xs divide-y divide-gray-700">
          {finished.length === 0 && (
            <tr><td colSpan={cols} className="p-4 text-center text-gray-500">Nema reklamacija koje čekaju preuzimanje</td></tr>
          )}
          {filtered.length === 0 && finished.length > 0 && (
            <tr><td colSpan={cols} className="p-4 text-center text-gray-500">Nema rezultata za "{query}"</td></tr>
          )}
          {visible.map((c, i) => (
            <tr key={c.id} className="bg-yellow-950/10 hover:bg-yellow-950/30 transition">
              <td className="p-2 text-gray-500 font-mono text-[10px]">{(page - 1) * PAGE_SIZE + i + 1}</td>
              <td className="p-2 font-mono font-bold text-orange-400">
                {c.order_id}<br />
                <span className="text-[10px] text-gray-500">{formatDate(c.intake_date)}</span>
              </td>
              <td className="p-2">
                <strong>{c.client_name}</strong><br />
                <span className="text-[11px] text-gray-400 font-mono">{c.phone}</span><br />
                <span className="text-indigo-400 font-semibold">{c.device_model}</span>
                {c.branch && <><br /><span className="text-[10px] text-yellow-500">🏢 {c.branch}</span></>}
              </td>
              <td className="p-2">
                <span className={`font-bold text-xs ${STATUS_COLORS[c.status] ?? 'text-gray-300'}`}>{c.status}</span>
                {c.resolution_notes && (
                  <><br /><span className="text-[10px] text-gray-400 line-clamp-1">{c.resolution_notes}</span></>
                )}
              </td>
              {canManage && (
                <td className="p-2 text-right whitespace-nowrap space-x-1">
                  <button
                    onClick={() => { printComplaintRevers(c); onPickup(c); }}
                    className="bg-green-600 hover:bg-green-500 text-white font-bold px-2 py-1 rounded shadow text-[11px]">
                    ✅ Preuzeto
                  </button>
                  <button onClick={() => onView(c)} className="bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 px-2 py-1 rounded text-[10px]">👁️</button>
                </td>
              )}
            </tr>
          ))}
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

export default FinishedComplaintsTable;
