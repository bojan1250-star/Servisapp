import React, { useMemo, useState } from 'react';
import type { Repair, Profile } from '@/types/types';
import { formatDate } from '@/lib/print';

interface Props {
  repairs: Repair[];
  profilesMap: Record<string, Profile>;
}

const fmt = (n: number) => n.toFixed(2) + ' €';

const toYearMonth = (d: string | null | undefined): string => (!d ? '' : d.slice(0, 7));
const toDate = (d: string | null | undefined): string => (!d ? '' : d.slice(0, 10));

const MONTHS = [
  'Januar', 'Februar', 'Mart', 'April', 'Maj', 'Jun',
  'Jul', 'Avgust', 'Septembar', 'Oktobar', 'Novembar', 'Decembar',
];

const monthLabel = (m: string) => {
  const [y, mo] = m.split('-');
  return `${MONTHS[parseInt(mo) - 1]} ${y}`;
};

const roleLabel = (role: string) => {
  if (role === 'super_admin') return { label: 'Super Admin', cls: 'bg-yellow-900/50 text-yellow-300' };
  if (role === 'serviser') return { label: 'Serviser', cls: 'bg-indigo-900/50 text-indigo-300' };
  return { label: 'Prodavac', cls: 'bg-emerald-900/50 text-emerald-300' };
};

// Shared sub-components
const StatPill: React.FC<{ label: string; value: string; color: string }> = ({ label, value, color }) => (
  <div className="text-center">
    <p className="text-[10px] text-gray-500 uppercase">{label}</p>
    <p className={`font-bold text-sm ${color}`}>{value}</p>
  </div>
);

const CreatedTable: React.FC<{ repairs: Repair[] }> = ({ repairs: rows }) => (
  <div>
    <h4 className="text-[11px] font-bold uppercase text-indigo-400 mb-2 tracking-wider">📋 Kreirani nalozi ({rows.length})</h4>
    <div className="overflow-x-auto">
      <table className="w-full text-xs text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-700 text-gray-500 text-[10px] uppercase">
            <th className="p-2">Nalog</th><th className="p-2">Klijent</th>
            <th className="p-2">Uređaj</th><th className="p-2">Status</th>
            <th className="p-2">Datum prijema</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-700/60">
          {rows.map(r => (
            <tr key={r.id} className="hover:bg-gray-700/20 transition">
              <td className="p-2 font-mono text-indigo-400 font-bold whitespace-nowrap">{r.order_id}</td>
              <td className="p-2 text-gray-200 whitespace-nowrap">{r.client_name}</td>
              <td className="p-2 text-gray-400 whitespace-nowrap">{r.device_model}</td>
              <td className="p-2 whitespace-nowrap">
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                  r.status === 'Preuzeto' ? 'bg-gray-700 text-green-300' :
                  r.status === 'Završeno' ? 'bg-green-900/40 text-green-400' :
                  r.status === 'Otkazano' ? 'bg-red-950 text-red-400' :
                  'bg-yellow-900/40 text-yellow-300'
                }`}>{r.status}</span>
              </td>
              <td className="p-2 text-gray-500 whitespace-nowrap">{formatDate(r.intake_date)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const ClosedTable: React.FC<{ repairs: Repair[]; revenue: number; partsCost: number; profit: number }> = ({ repairs: rows, revenue, partsCost, profit }) => (
  <div>
    <h4 className="text-[11px] font-bold uppercase text-emerald-400 mb-2 tracking-wider">✅ Zatvorene popravke ({rows.length})</h4>
    <div className="overflow-x-auto">
      <table className="w-full text-xs text-left border-collapse">
        <thead>
          <tr className="border-b border-gray-700 text-gray-500 text-[10px] uppercase">
            <th className="p-2">Nalog</th><th className="p-2">Klijent</th>
            <th className="p-2">Uređaj</th><th className="p-2">Datum preuz.</th>
            <th className="p-2 text-right">Prihod</th>
            <th className="p-2 text-right">Dijelovi</th>
            <th className="p-2 text-right">Profit</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-700/60">
          {rows.slice().sort((a, b) => (b.pickup_date ?? '').localeCompare(a.pickup_date ?? '')).map(r => {
            const p = Number(r.customer_price) - Number(r.parts_cost);
            return (
              <tr key={r.id} className="hover:bg-gray-700/20 transition">
                <td className="p-2 font-mono text-indigo-400 font-bold whitespace-nowrap">{r.order_id}</td>
                <td className="p-2 text-gray-200 whitespace-nowrap">{r.client_name}</td>
                <td className="p-2 text-gray-400 whitespace-nowrap">{r.device_model}</td>
                <td className="p-2 text-gray-500 whitespace-nowrap">{formatDate(r.pickup_date)}</td>
                <td className="p-2 text-right text-green-400 font-semibold whitespace-nowrap">{Number(r.customer_price).toFixed(2)} €</td>
                <td className="p-2 text-right text-amber-400 whitespace-nowrap">{Number(r.parts_cost).toFixed(2)} €</td>
                <td className={`p-2 text-right font-semibold whitespace-nowrap ${p >= 0 ? 'text-emerald-300' : 'text-red-400'}`}>{p.toFixed(2)} €</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-gray-600 text-gray-300 font-bold">
            <td colSpan={4} className="p-2 text-right text-[10px] text-gray-500 uppercase">Ukupno</td>
            <td className="p-2 text-right text-green-400">{fmt(revenue)}</td>
            <td className="p-2 text-right text-amber-400">{fmt(partsCost)}</td>
            <td className={`p-2 text-right ${profit >= 0 ? 'text-emerald-300' : 'text-red-400'}`}>{fmt(profit)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  </div>
);

// Build per-person stats for a given period filter
function buildStats(
  staffIds: string[],
  profilesMap: Record<string, Profile>,
  repairs: Repair[],
  matchCreated: (r: Repair) => boolean,
  matchClosed: (r: Repair) => boolean,
) {
  return staffIds.map(id => {
    const p = profilesMap[id];
    const created = repairs.filter(r => r.created_by === id && matchCreated(r));
    const closedRepairs = repairs.filter(r => r.closed_by === id && matchClosed(r));
    const revenue = closedRepairs.reduce((s, r) => s + Number(r.customer_price), 0);
    const partsCost = closedRepairs.reduce((s, r) => s + Number(r.parts_cost), 0);
    const profit = revenue - partsCost;
    return { id, profile: p, created, closedRepairs, revenue, partsCost, profit };
  }).filter(s => s.created.length > 0 || s.closedRepairs.length > 0);
}

const StaffReportPanel: React.FC<Props> = ({ repairs, profilesMap }) => {
  const today = new Date().toISOString().slice(0, 10);
  const currentMonth = today.slice(0, 7);

  const [view, setView] = useState<'daily' | 'monthly'>('daily');
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    repairs.forEach(r => {
      const m = toYearMonth(r.created_at); if (m) months.add(m);
      const c = toYearMonth(r.pickup_date); if (c) months.add(c);
    });
    if (!months.has(currentMonth)) months.add(currentMonth);
    return Array.from(months).sort().reverse();
  }, [repairs, currentMonth]);

  const staffIds = useMemo(() => {
    const ids = new Set<string>();
    Object.keys(profilesMap).forEach(id => ids.add(id));
    repairs.forEach(r => {
      if (r.created_by) ids.add(r.created_by);
      if (r.closed_by) ids.add(r.closed_by);
    });
    return Array.from(ids).filter(id => profilesMap[id]);
  }, [repairs, profilesMap]);

  const dailyStats = useMemo(() => buildStats(
    staffIds, profilesMap, repairs,
    r => toDate(r.intake_date) === selectedDate,
    r => toDate(r.pickup_date) === selectedDate,
  ), [staffIds, profilesMap, repairs, selectedDate]);

  const monthlyStats = useMemo(() => buildStats(
    staffIds, profilesMap, repairs,
    r => toYearMonth(r.created_at) === selectedMonth,
    r => toYearMonth(r.pickup_date) === selectedMonth,
  ), [staffIds, profilesMap, repairs, selectedMonth]);

  const stats = view === 'daily' ? dailyStats : monthlyStats;
  const emptyLabel = view === 'daily'
    ? `Nema aktivnosti osoblja za ${formatDate(selectedDate)}`
    : `Nema aktivnosti osoblja za ${monthLabel(selectedMonth)}`;

  return (
    <div className="space-y-4">
      {/* Header with tab switcher */}
      <div className="bg-indigo-900/20 border border-indigo-700/40 rounded-lg px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <span className="text-indigo-300 text-xl">👥</span>
          <div>
            <p className="text-indigo-200 text-sm font-bold">Pregled rada osoblja po osobi</p>
            <p className="text-indigo-400/70 text-xs">Kreirani nalozi, zatvorene popravke i zarada</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* View toggle */}
          <div className="flex rounded overflow-hidden border border-gray-600">
            <button
              onClick={() => { setView('daily'); setExpandedId(null); }}
              className={`text-xs px-3 py-1 transition ${view === 'daily' ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
            >📅 Dnevni</button>
            <button
              onClick={() => { setView('monthly'); setExpandedId(null); }}
              className={`text-xs px-3 py-1 transition ${view === 'monthly' ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
            >📆 Mjesečni</button>
          </div>
          {/* Date / month selector */}
          {view === 'daily' ? (
            <input
              type="date"
              value={selectedDate}
              onChange={e => { setSelectedDate(e.target.value); setExpandedId(null); }}
              className="bg-gray-700 border border-gray-600 text-gray-200 text-xs rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
            />
          ) : (
            <select
              value={selectedMonth}
              onChange={e => { setSelectedMonth(e.target.value); setExpandedId(null); }}
              className="bg-gray-700 border border-gray-600 text-gray-200 text-xs rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
            >
              {availableMonths.map(m => (
                <option key={m} value={m}>{monthLabel(m)}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {stats.length === 0 ? (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-8 text-center text-gray-500 text-sm">
          {emptyLabel}
        </div>
      ) : (
        <div className="space-y-3">
          {stats.map(s => {
            const { label: rLabel, cls: rCls } = roleLabel(s.profile.role);
            const isExpanded = expandedId === s.id;
            return (
              <div key={s.id} className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden shadow-md">
                <div
                  className="flex items-center gap-4 px-4 py-3 cursor-pointer hover:bg-gray-700/40 transition flex-wrap"
                  onClick={() => setExpandedId(isExpanded ? null : s.id)}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-sm font-bold text-gray-200 shrink-0">
                      {s.profile.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-gray-100 truncate">{s.profile.full_name}</p>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${rCls}`}>{rLabel}</span>
                    </div>
                  </div>
                  <div className="flex gap-4 flex-wrap shrink-0">
                    <StatPill label="Kreirao" value={String(s.created.length)} color="text-indigo-300" />
                    <StatPill label="Zatvorio" value={String(s.closedRepairs.length)} color="text-green-300" />
                    <StatPill label="Prihod" value={fmt(s.revenue)} color="text-green-400" />
                    <StatPill label="Dijelovi" value={fmt(s.partsCost)} color="text-amber-400" />
                    <StatPill label="Profit" value={fmt(s.profit)} color={s.profit >= 0 ? 'text-emerald-300' : 'text-red-400'} />
                  </div>
                  <span className="text-gray-500 text-xs ml-2">{isExpanded ? '▲' : '▼'}</span>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-700 px-4 pb-4 pt-3 space-y-4">
                    {s.created.length > 0 && <CreatedTable repairs={s.created} />}
                    {s.closedRepairs.length > 0 && (
                      <ClosedTable repairs={s.closedRepairs} revenue={s.revenue} partsCost={s.partsCost} profit={s.profit} />
                    )}
                    {s.created.length === 0 && s.closedRepairs.length === 0 && (
                      <p className="text-gray-500 text-xs text-center py-2">Nema aktivnosti u odabranom periodu</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StaffReportPanel;
