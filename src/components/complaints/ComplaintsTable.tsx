import React, { useState, useEffect } from 'react';
import type { Complaint, ComplaintStatus } from '@/types/types';
import { formatDate } from '@/lib/print';

interface Props {
  complaints: Complaint[];
  isServiser: boolean;
  onStatusChange: (id: string, status: ComplaintStatus) => void;
  onView: (c: Complaint) => void;
  onResolve: (c: Complaint) => void;
  onDelete: (id: string) => void;
}

const PAGE_SIZE = 10;

const STATUS_COLORS: Record<ComplaintStatus, string> = {
  'Dijagnostika':         'text-indigo-400',
  'Nova':                 'text-gray-300',
  'Čeka se dio':          'text-yellow-400',
  'Čeka se dostava':      'text-orange-300',
  'Čeka se knjižno':      'text-purple-400',
  'Riješena':             'text-blue-400',
  'Odobrena zamjena':     'text-cyan-400',
  'Odradjena popravka':   'text-green-400',
  'Odobren povrat novca': 'text-pink-400',
  'Preuzeto':             'text-gray-500',
};

const STATUS_ICONS: Record<ComplaintStatus, string> = {
  'Dijagnostika':         '🔍',
  'Nova':                 '🆕',
  'Čeka se dio':          '🔩',
  'Čeka se dostava':      '🚚',
  'Čeka se knjižno':      '📄',
  'Preuzeto':             '📦',
  'Riješena':             '🔵',
  'Odobrena zamjena':     '🔄',
  'Odradjena popravka':   '🔧',
  'Odobren povrat novca': '💰',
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

const ComplaintsTable: React.FC<Props> = ({ complaints, isServiser, onStatusChange, onView, onResolve, onDelete }) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | ''>('');
  const [page, setPage] = useState(1);

  const filtered = complaints.filter(c =>
    (!statusFilter || c.status === statusFilter) &&
    (!query.trim() || match(c, query))
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [query, statusFilter]);

  const isResolved = (c: Complaint) =>
    c.status === 'Riješena' ||
    c.status === 'Odobrena zamjena' ||
    c.status === 'Odradjena popravka' ||
    c.status === 'Odobren povrat novca';

  return (
    <div className="bg-gray-800 p-5 rounded-xl border border-orange-600/30 overflow-x-auto shadow-md">
      <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
        <h2 className="text-base font-bold text-orange-400 flex items-center gap-2">📋 Reklamacije</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as ComplaintStatus | '')}
            className="text-xs bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white focus:outline-none focus:border-orange-500"
          >
            <option value="">Svi statusi</option>
            <option value="Dijagnostika">🔍 Dijagnostika</option>
            <option value="Nova">🆕 Nova</option>
            <option value="Čeka se dio">🔩 Čeka se dio</option>
            <option value="Čeka se dostava">🚚 Čeka se dostava</option>
            <option value="Čeka se knjižno">📄 Čeka se knjižno</option>
            <option value="Riješena">🔵 Riješena</option>
            <option value="Odobrena zamjena">🔄 Odobrena zamjena</option>
            <option value="Odradjena popravka">🔧 Odradjena popravka</option>
            <option value="Odobren povrat novca">💰 Odobren povrat novca</option>
          </select>
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="🔍 Pretraži..."
            className="text-xs bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 w-44"
          />
          {(query.trim() || statusFilter) && (
            <span className="text-[10px] text-gray-400 whitespace-nowrap">{filtered.length} / {complaints.length}</span>
          )}
        </div>
      </div>

      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-700 text-gray-400 text-xs uppercase">
            <th className="p-2 w-6">#</th>
            <th className="p-2">Nalog</th>
            <th className="p-2">Klijent &amp; Uređaj</th>
            <th className="p-2">Opis reklamacije</th>
            <th className="p-2">Status</th>
            <th className="p-2 text-right">Akcije</th>
          </tr>
        </thead>
        <tbody className="text-xs divide-y divide-gray-700">
          {complaints.length === 0 && (
            <tr><td colSpan={6} className="p-4 text-center text-gray-500">Nema reklamacija</td></tr>
          )}
          {filtered.length === 0 && complaints.length > 0 && (
            <tr><td colSpan={6} className="p-4 text-center text-gray-500">Nema rezultata</td></tr>
          )}
          {visible.map((c, i) => (
            <tr key={c.id} className={`hover:bg-gray-700/40 transition ${isResolved(c) ? 'opacity-60' : ''}`}>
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
              <td className="p-2 text-gray-300 max-w-[200px]">
                <span className="line-clamp-2">{c.complaint_description}</span>
                <span className="text-[10px] text-gray-500 font-mono">SN: {c.serial_number}</span>
              </td>
              <td className="p-2">
                {isServiser && !isResolved(c) ? (
                  <select
                    value={c.status}
                    onChange={e => onStatusChange(c.id, e.target.value as ComplaintStatus)}
                    className="text-[11px] rounded p-1 bg-gray-700 text-white border border-gray-600"
                  >
                    <option value="Dijagnostika">🔍 Dijagnostika</option>
                    <option value="Nova">🆕 Nova</option>
                    <option value="Čeka se dio">🔩 Čeka se dio</option>
                    <option value="Čeka se dostava">🚚 Čeka se dostava</option>
                    <option value="Čeka se knjižno">📄 Čeka se knjižno</option>
                  </select>
                ) : (
                  <span className={`text-xs font-semibold ${STATUS_COLORS[c.status]}`}>
                    {STATUS_ICONS[c.status]} {c.status}
                  </span>
                )}
              </td>
              <td className="p-2 text-right space-x-1 whitespace-nowrap">
                <button onClick={() => onView(c)} className="bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 px-2 py-1 rounded text-[10px]">👁️ Pregled</button>
                {isServiser && !isResolved(c) && (
                  <button onClick={() => onResolve(c)} className="bg-orange-600 hover:bg-orange-500 text-white font-bold px-2 py-1 rounded text-[11px]">✅ Zatvori</button>
                )}
                {isServiser && (
                  <button onClick={() => onDelete(c.id)} className="bg-red-900/60 hover:bg-red-800 text-red-300 px-2 py-1 rounded text-[10px]">🗑️</button>
                )}
              </td>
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

export default ComplaintsTable;
