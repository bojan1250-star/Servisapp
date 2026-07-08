import React, { useState, useEffect } from 'react';
import type { Repair } from '@/types/types';
import { formatDate } from '@/lib/print';

interface Props {
  repairs: Repair[];
  isServiser: boolean;
  onPickup: (r: Repair) => void;
  onView: (r: Repair) => void;
  onPrint: (r: Repair) => void;
}

const PAGE_SIZE = 10;

const BRANCHES = ['Podgorica', 'Nikšić', 'Bar', 'Bijelo Polje', 'Herceg Novi', 'Berane'];

const match = (r: Repair, q: string) => {
  const s = q.toLowerCase();
  return (
    r.client_name.toLowerCase().includes(s) ||
    r.order_id.toLowerCase().includes(s) ||
    r.device_model.toLowerCase().includes(s) ||
    r.serial_number.toLowerCase().includes(s) ||
    r.phone.toLowerCase().includes(s) ||
    (r.branch ?? '').toLowerCase().includes(s)
  );
};

const FinishedRepairsTable: React.FC<Props> = ({ repairs, isServiser, onPickup, onView, onPrint }) => {
  const [query, setQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [page, setPage] = useState(1);

  const finished = repairs.filter(r => r.status === 'Završeno').slice().reverse();
  const filtered = finished.filter(r =>
    (!branchFilter || r.branch === branchFilter) &&
    (!query.trim() || match(r, query))
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [query, branchFilter]);

  const cols = isServiser ? 6 : 5;

  return (
    <div className="bg-gray-800 p-5 rounded-xl border border-green-600/30 overflow-x-auto shadow-md">
      <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
        <h2 className="text-base font-bold text-green-400 flex items-center gap-2">🟢 2. Završeni Uređaji (Čeka se klijent)</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={branchFilter}
            onChange={e => setBranchFilter(e.target.value)}
            className="text-xs bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white focus:outline-none focus:border-green-500"
          >
            <option value="">🏢 Sve radnje</option>
            {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="🔍 Pretraži..."
            className="text-xs bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 w-44"
          />
          {(query.trim() || branchFilter) && (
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
            <th className="p-2">Urađeno u servisu</th>
            {isServiser && <th className="p-2">Cijena</th>}
            <th className="p-2 text-right">Isporuka / Akcija</th>
          </tr>
        </thead>
        <tbody className="text-xs divide-y divide-gray-700">
          {finished.length === 0 && (
            <tr><td colSpan={cols} className="p-4 text-center text-gray-500">Nema završenih naloga koji čekaju preuzimanje</td></tr>
          )}
          {filtered.length === 0 && finished.length > 0 && (
            <tr><td colSpan={cols} className="p-4 text-center text-gray-500">Nema rezultata za "{query}"</td></tr>
          )}
          {paginated.map((r, i) => (
            <tr key={r.id} className="bg-green-950/20 hover:bg-green-950/40 transition">
              <td className="p-2 text-gray-500 font-mono text-[10px]">{(page - 1) * PAGE_SIZE + i + 1}</td>
              <td className="p-2 font-mono font-bold text-green-400">
                {r.order_id}<br />
                <span className="text-[10px] text-gray-500">{formatDate(r.intake_date)}</span>
              </td>
              <td className="p-2">
                <strong>{r.client_name}</strong><br />
                <span className="text-[11px] text-gray-400 font-mono">{r.phone}</span><br />
                <span className="text-indigo-400 font-semibold">{r.device_model}</span>
                {r.branch && <><br /><span className="text-[10px] text-yellow-500">🏢 {r.branch}</span></>}
              </td>
              <td className="p-2 text-green-300 font-medium">
                {r.work_notes}<br />
                <span className="text-[10px] text-gray-500 font-mono">SN: {r.serial_number}</span>
              </td>
              {isServiser && (
                <td className="p-2 font-black text-green-400">{Number(r.customer_price).toFixed(2)} €</td>
              )}
              <td className="p-2 text-right whitespace-nowrap space-x-1">
                <button onClick={() => onPickup(r)} className="bg-green-600 hover:bg-green-500 text-white font-bold px-2 py-1 rounded shadow text-[11px]">✅ Preuzeto</button>
                <button onClick={() => onView(r)} className="bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 px-2 py-1 rounded text-[10px]">👁️</button>
                <button onClick={() => onPrint(r)} className="bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded text-[10px]">🖨️</button>
              </td>
            </tr>
          ))}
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

export default FinishedRepairsTable;
