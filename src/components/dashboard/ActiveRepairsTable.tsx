import React, { useState, useEffect } from 'react';
import type { Repair, RepairStatus } from '@/types/types';
import { formatDate } from '@/lib/print';

interface Props {
  repairs: Repair[];
  isServiser: boolean;
  onStatusChange: (id: string, status: RepairStatus) => void;
  onView: (r: Repair) => void;
  onPrint: (r: Repair) => void;
  onCloseOrder: (r: Repair) => void;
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

const ActiveRepairsTable: React.FC<Props> = ({ repairs, isServiser, onStatusChange, onView, onPrint }) => {
  const [query, setQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [page, setPage] = useState(1);

  const active = repairs
    .filter(r => r.status === 'Dijagnostika' || r.status === 'U radu' || r.status === 'Čeka se dio')
    .slice()
    .reverse();

  const filtered = active.filter(r =>
    (!branchFilter || r.branch === branchFilter) &&
    (!query.trim() || match(r, query))
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [query, branchFilter]);

  const handleStatusChange = (id: string, val: string) => {
    if (val === 'Završeno') {
      const rep = repairs.find(r => r.id === id);
      if (rep) onStatusChange(id, 'Završeno');
    } else {
      onStatusChange(id, val as RepairStatus);
    }
  };

  return (
    <div className="bg-gray-800 p-5 rounded-xl border border-yellow-600/30 overflow-x-auto shadow-md">
      <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
        <h2 className="text-base font-bold text-yellow-400 flex items-center gap-2">🛠️ 1. Aktivni Servisi (U radu)</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={branchFilter}
            onChange={e => setBranchFilter(e.target.value)}
            className="text-xs bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white focus:outline-none focus:border-yellow-500"
          >
            <option value="">🏢 Sve radnje</option>
            {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="🔍 Pretraži..."
            className="text-xs bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500 w-44"
          />
          {(query.trim() || branchFilter) && (
            <span className="text-[10px] text-gray-400 whitespace-nowrap">{filtered.length} / {active.length}</span>
          )}
        </div>
      </div>
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-700 text-gray-400 text-xs uppercase">
            <th className="p-2 w-6">#</th>
            <th className="p-2">Nalog</th>
            <th className="p-2">Klijent &amp; Uređaj</th>
            <th className="p-2">Opis kvara</th>
            <th className="p-2">Status</th>
            <th className="p-2 text-right">Akcije</th>
          </tr>
        </thead>
        <tbody className="text-xs divide-y divide-gray-700">
          {active.length === 0 && (
            <tr><td colSpan={6} className="p-4 text-center text-gray-500">Nema aktivnih servisa</td></tr>
          )}
          {filtered.length === 0 && active.length > 0 && (
            <tr><td colSpan={6} className="p-4 text-center text-gray-500">Nema rezultata za "{query}"</td></tr>
          )}
          {paginated.map((r, i) => (
            <tr key={r.id} className="hover:bg-gray-700/40 transition">
              <td className="p-2 text-gray-500 font-mono text-[10px]">{(page - 1) * PAGE_SIZE + i + 1}</td>
              <td className="p-2 font-mono font-bold text-indigo-400">
                {r.order_id}<br />
                <span className="text-[10px] text-gray-500">{formatDate(r.intake_date)}</span>
              </td>
              <td className="p-2">
                <strong>{r.client_name}</strong><br />
                <span className="text-[11px] text-gray-400 font-mono">{r.phone}</span><br />
                <span className="text-indigo-400 font-semibold">{r.device_model}</span>
                {r.branch && <><br /><span className="text-[10px] text-yellow-500">🏢 {r.branch}</span></>}
              </td>
              <td className="p-2 text-gray-300">
                {r.fault_description}<br />
                <span className="text-[10px] text-gray-500 font-mono">SN: {r.serial_number}</span>
              </td>
              <td className="p-2">
                {isServiser ? (
                  <select
                    value={r.status}
                    onChange={e => handleStatusChange(r.id, e.target.value)}
                    className="text-[11px] rounded p-1 bg-gray-700 text-white border border-gray-600"
                  >
                    <option value="Dijagnostika">🔍 Dijagnostika</option>
                    <option value="U radu">🟡 U radu</option>
                    <option value="Čeka se dio">🟠 Čeka se dio</option>
                    <option value="Završeno">🟢 Završi rad</option>
                    <option value="Otkazano">🔴 Otkazano</option>
                  </select>
                ) : (
                  <span className="text-xs text-gray-300">{r.status}</span>
                )}
              </td>
              <td className="p-2 text-right space-x-1 whitespace-nowrap">
                <button onClick={() => onView(r)} className="bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 px-2 py-1 rounded text-[10px]">👁️ Pregled</button>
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

export default ActiveRepairsTable;
