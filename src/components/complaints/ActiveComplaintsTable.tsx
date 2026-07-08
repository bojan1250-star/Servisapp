import React, { useState, useEffect } from 'react';
import type { Complaint, ComplaintStatus, Profile } from '@/types/types';
import { formatDate, printComplaintRevers } from '@/lib/print';
import ComplaintNotesPanel from './ComplaintNotesPanel';

interface Props {
  complaints: Complaint[];
  isServiser: boolean;
  canManage: boolean;
  userId: string;
  profilesMap: Record<string, Profile>;
  onStatusChange: (id: string, status: ComplaintStatus) => void;
  onView: (c: Complaint) => void;
  onResolve: (c: Complaint) => void;
}

const PAGE_SIZE = 10;

const parseIntakeDate = (d: string): Date => {
  // supports dd.mm.yyyy or ISO format
  const p = d.split('.');
  if (p.length === 3) return new Date(Number(p[2]), Number(p[1]) - 1, Number(p[0]));
  return new Date(d);
};

const getDaysOpen = (intakeDate: string): number => {
  const intake = parseIntakeDate(intakeDate);
  const now = new Date();
  return Math.floor((now.getTime() - intake.getTime()) / (1000 * 60 * 60 * 24));
};

const WarningBadge: React.FC<{ days: number }> = ({ days }) => {
  if (days >= 15) return (
    <span className="inline-flex items-center gap-1 bg-red-900/70 border border-red-500 text-red-300 text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
      🚨 {days}d — Istekao zakonski rok
    </span>
  );
  if (days >= 7) return (
    <span className="inline-flex items-center gap-1 bg-yellow-900/60 border border-yellow-500 text-yellow-300 text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
      ⚠️ {days}d — Upozorenje
    </span>
  );
  return null;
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

const ActiveComplaintsTable: React.FC<Props> = ({ complaints, isServiser, canManage, userId, profilesMap, onStatusChange, onView, onResolve }) => {
  const [query, setQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [page, setPage] = useState(1);
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());

  const toggleNotes = (id: string) =>
    setExpandedNotes(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const active = complaints
    .filter(c => c.status === 'Dijagnostika' || c.status === 'Nova' || c.status === 'Čeka se dio' || c.status === 'Čeka se dostava' || c.status === 'Čeka se knjižno')
    .slice()
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const filtered = active.filter(c =>
    (!branchFilter || c.branch === branchFilter) &&
    (!query.trim() || match(c, query))
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [query, branchFilter]);

  return (
    <div className="bg-gray-800 p-5 rounded-xl border border-orange-600/30 overflow-x-auto shadow-md">
      <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
        <h2 className="text-base font-bold text-orange-400 flex items-center gap-2">📋 1. Aktivne Reklamacije</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="text"
            value={branchFilter}
            onChange={e => setBranchFilter(e.target.value)}
            placeholder="🏢 Radnja..."
            className="text-xs bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 w-32"
          />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="🔍 Pretraži..."
            className="text-xs bg-gray-700 border border-gray-600 rounded px-2 py-1 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 w-44"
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
            <th className="p-2">Opis reklamacije</th>
            <th className="p-2">Status</th>
            <th className="p-2 text-right">Akcije</th>
          </tr>
        </thead>
        <tbody className="text-xs divide-y divide-gray-700">
          {active.length === 0 && (
            <tr><td colSpan={6} className="p-4 text-center text-gray-500">Nema aktivnih reklamacija</td></tr>
          )}
          {filtered.length === 0 && active.length > 0 && (
            <tr><td colSpan={6} className="p-4 text-center text-gray-500">Nema rezultata za "{query}"</td></tr>
          )}
          {visible.map((c, i) => (
            <React.Fragment key={c.id}>
              <tr className="hover:bg-gray-700/40 transition">
                <td className="p-2 text-gray-500 font-mono text-[10px]">{(page - 1) * PAGE_SIZE + i + 1}</td>
                <td className="p-2 font-mono font-bold text-orange-400">
                  {c.order_id}<br />
                  <span className="text-[10px] text-gray-500">{formatDate(c.intake_date)}</span><br />
                  <WarningBadge days={getDaysOpen(c.intake_date)} />
                </td>
                <td className="p-2">
                  <strong>{c.client_name}</strong><br />
                  <span className="text-[11px] text-gray-400 font-mono">{c.phone}</span><br />
                  <span className="text-indigo-400 font-semibold">{c.device_model}</span>
                  {c.branch && <><br /><span className="text-[10px] text-yellow-500">🏢 {c.branch}</span></>}
                </td>
                <td className="p-2 text-gray-300">
                  <span className="line-clamp-2">{c.complaint_description}</span><br />
                  <span className="text-[10px] text-gray-500 font-mono">SN: {c.serial_number}</span>
                </td>
                <td className="p-2">
                  {canManage ? (
                    <select
                      value={c.status}
                      onChange={e => onStatusChange(c.id, e.target.value as ComplaintStatus)}
                      className="text-[11px] rounded p-1 bg-gray-700 text-white border border-gray-600"
                    >
                      <option value="Dijagnostika">🔍 Dijagnostika</option>
                      <option value="Čeka se dio">🔩 Čeka se dio</option>
                      <option value="Čeka se dostava">🚚 Čeka se dostava</option>
                      <option value="Čeka se knjižno">📄 Čeka se knjižno</option>
                    </select>
                  ) : (
                    <span className="text-xs text-gray-300">{c.status}</span>
                  )}
                </td>
                <td className="p-2 text-right space-x-1 whitespace-nowrap">
                  <button onClick={() => onView(c)} className="bg-indigo-900/60 hover:bg-indigo-800 text-indigo-200 px-2 py-1 rounded text-[10px]">👁️ Pregled</button>
                  <button onClick={() => printComplaintRevers(c)} className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-2 py-1 rounded text-[10px]">🖨️ Revers</button>
                  <button
                    onClick={() => toggleNotes(c.id)}
                    className={`px-2 py-1 rounded text-[10px] font-bold transition ${expandedNotes.has(c.id) ? 'bg-orange-700 text-white' : 'bg-gray-700 hover:bg-gray-600 text-orange-300'}`}
                  >📝 Tok</button>
                  {canManage && (
                    <button onClick={() => onResolve(c)} className="bg-orange-600 hover:bg-orange-500 text-white font-bold px-2 py-1 rounded text-[11px]">✅ Zatvori</button>
                  )}
                </td>
              </tr>
              {expandedNotes.has(c.id) && (
                <tr className="bg-gray-900/40">
                  <td colSpan={6} className="px-4 pb-3 pt-0">
                    <ComplaintNotesPanel complaintId={c.id} complaintOrderId={c.order_id || ''} userId={userId} profilesMap={profilesMap} />
                  </td>
                </tr>
              )}
            </React.Fragment>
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

export default ActiveComplaintsTable;
