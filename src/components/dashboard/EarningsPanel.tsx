import React, { useMemo, useState } from 'react';
import type { Repair, Profile } from '@/types/types';
import { formatDate } from '@/lib/print';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface Props {
  repairs: Repair[];
  profilesMap: Record<string, Profile>;
}

const fmt = (n: number) => n.toFixed(2) + ' €';

type EarningsTab = 'dnevni' | 'mjesecni' | 'po_danu';

const TABS: { id: EarningsTab; label: string }[] = [
  { id: 'dnevni', label: '✅ Završeno Danas' },
  { id: 'mjesecni', label: '📆 Mjesečni pregled' },
  { id: 'po_danu', label: '📊 Preuzimanja po danu' },
];

const EarningsPanel: React.FC<Props> = ({ repairs, profilesMap }) => {
  const today = new Date().toISOString().split('T')[0];
  const currentMonth = today.slice(0, 7);

  const [activeTab, setActiveTab] = useState<EarningsTab>('dnevni');
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedDay, setSelectedDay] = useState(today);
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());

  const toggleDay = (date: string) =>
    setExpandedDays(prev => {
      const next = new Set(prev);
      next.has(date) ? next.delete(date) : next.add(date);
      return next;
    });

  const completed = useMemo(() => repairs.filter(r => r.status === 'Preuzeto'), [repairs]);

  const daily = useMemo(
    () => completed.filter(r => r.pickup_date?.slice(0, 10) === selectedDay),
    [completed, selectedDay]
  );
  const dailyRevenue = daily.reduce((s, r) => s + Number(r.customer_price), 0);
  const dailyParts = daily.reduce((s, r) => s + Number(r.parts_cost), 0);
  const dailyProfit = dailyRevenue - dailyParts;

  const monthly = useMemo(
    () => completed.filter(r => r.pickup_date?.startsWith(selectedMonth)),
    [completed, selectedMonth]
  );
  const monthlyRevenue = monthly.reduce((s, r) => s + Number(r.customer_price), 0);
  const monthlyParts = monthly.reduce((s, r) => s + Number(r.parts_cost), 0);
  const monthlyProfit = monthlyRevenue - monthlyParts;

  const availableMonths = useMemo(() => {
    const months = new Set(completed.map(r => r.pickup_date?.slice(0, 7)).filter(Boolean) as string[]);
    if (!months.has(currentMonth)) months.add(currentMonth);
    return Array.from(months).sort().reverse();
  }, [completed, currentMonth]);

  // Group monthly repairs by day, keep repair refs for expand
  const dailyBreakdown = useMemo(() => {
    const map = new Map<string, { count: number; revenue: number; parts: number; items: Repair[] }>();
    for (const r of monthly) {
      const day = r.pickup_date?.slice(0, 10);
      if (!day) continue;
      const entry = map.get(day) ?? { count: 0, revenue: 0, parts: 0, items: [] };
      entry.count += 1;
      entry.revenue += Number(r.customer_price);
      entry.parts += Number(r.parts_cost);
      entry.items.push(r);
      map.set(day, entry);
    }
    return Array.from(map.entries())
      .map(([date, v]) => ({ date, ...v, profit: v.revenue - v.parts }))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [monthly]);

  return (
    <div className="space-y-4">
      {/* Header banner */}
      <div className="bg-yellow-900/20 border border-yellow-700/40 rounded-lg px-4 py-3 flex items-center gap-3">
        <span className="text-yellow-400 text-xl">💰</span>
        <div>
          <p className="text-yellow-300 text-sm font-bold">Pregled Zarade — Super Admin</p>
          <p className="text-yellow-400/70 text-xs">Dnevni i mjesečni prihodi od servisnih naloga</p>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 bg-gray-800 border border-gray-700 rounded-xl p-1">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 text-xs font-semibold px-3 py-2 rounded-lg transition whitespace-nowrap
              ${activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Tab: Završeno Danas ── */}
      {activeTab === 'dnevni' && (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow-md">
          <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
            <h2 className="text-sm font-bold text-gray-300 uppercase tracking-wider">✅ Završeno Danas</h2>
            <input
              type="date" value={selectedDay} max={today}
              onChange={e => setSelectedDay(e.target.value)}
              className="bg-gray-700 border border-gray-600 text-gray-200 text-xs rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="Prihod" value={fmt(dailyRevenue)} color="text-green-400" />
            <StatCard label="Troškovi dijelova" value={fmt(dailyParts)} color="text-amber-400" />
            <StatCard label="Neto zarada" value={fmt(dailyProfit)} color={dailyProfit >= 0 ? 'text-emerald-300' : 'text-red-400'} />
          </div>
          {daily.length === 0 ? (
            <p className="text-gray-500 text-xs mt-3 text-center">Nema preuzetih uređaja za {formatDate(selectedDay)}</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-700 text-gray-400 text-[10px] uppercase">
                    <th className="p-2">Nalog</th><th className="p-2">Klijent</th><th className="p-2">Uređaj</th>
                    <th className="p-2">Zatvorio</th>
                    <th className="p-2">Preuzeto</th>
                    <th className="p-2 text-right">Prihod</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {daily.map(r => {
                    const zatvorio = r.closed_by ? (profilesMap[r.closed_by]?.full_name ?? '—') : '—';
                    const preuzeo = r.picked_up_by ? (profilesMap[r.picked_up_by]?.full_name ?? '—') : '—';
                    return (
                      <tr key={r.id} className="hover:bg-gray-700/30 transition">
                        <td className="p-2 font-mono text-indigo-400 font-bold whitespace-nowrap">{r.order_id}</td>
                        <td className="p-2 text-gray-200 whitespace-nowrap">{r.client_name}</td>
                        <td className="p-2 text-gray-400 whitespace-nowrap">{r.device_model}</td>
                        <td className="p-2 text-blue-300 whitespace-nowrap">{zatvorio}</td>
                        <td className="p-2 text-purple-300 whitespace-nowrap">{preuzeo}</td>
                        <td className="p-2 text-right text-green-400 font-semibold whitespace-nowrap">{Number(r.customer_price).toFixed(2)} €</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-gray-600 text-gray-300 font-bold">
                    <td colSpan={5} className="p-2 text-right text-xs text-gray-400">UKUPNO</td>
                    <td className="p-2 text-right text-green-400">{fmt(dailyRevenue)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Mjesečni pregled ── */}
      {activeTab === 'mjesecni' && (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow-md">
          <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
            <h2 className="text-sm font-bold text-gray-300 uppercase tracking-wider">📆 Mjesečni pregled</h2>
            <select
              value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}
              className="bg-gray-700 border border-gray-600 text-gray-200 text-xs rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
            >
              {availableMonths.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="Ukupan prihod" value={fmt(monthlyRevenue)} color="text-green-400" />
            <StatCard label="Troškovi dijelova" value={fmt(monthlyParts)} color="text-amber-400" />
            <StatCard label="Neto zarada" value={fmt(monthlyProfit)} color={monthlyProfit >= 0 ? 'text-emerald-300' : 'text-red-400'} />
          </div>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <StatCard label="Broj naloga" value={String(monthly.length)} color="text-indigo-300" small />
            <StatCard label="Prosj. po nalogu" value={monthly.length ? fmt(monthlyRevenue / monthly.length) : '0.00 €'} color="text-blue-300" small />
          </div>
          {monthly.length === 0 ? (
            <p className="text-gray-500 text-xs mt-3 text-center">Nema preuzetih uređaja za odabrani mjesec</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">🔧 Detalji naloga</h3>
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-700 text-gray-400 text-[10px] uppercase">
                    <th className="p-2">Nalog</th><th className="p-2">Klijent</th><th className="p-2">Uređaj</th>
                    <th className="p-2">Datum preuz.</th>
                    <th className="p-2">Serviser</th>
                    <th className="p-2">Preuzeto</th>
                    <th className="p-2 text-right">Prihod</th><th className="p-2 text-right">Dijelovi</th><th className="p-2 text-right">Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {monthly.slice().sort((a, b) => (b.pickup_date ?? '').localeCompare(a.pickup_date ?? ''))
                    .map(r => <RepairRow key={r.id} repair={r} showDate profilesMap={profilesMap} />)}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-gray-600 text-gray-300 font-bold">
                    <td colSpan={6} className="p-2 text-right text-xs text-gray-400">UKUPNO</td>
                    <td className="p-2 text-right text-green-400">{fmt(monthlyRevenue)}</td>
                    <td className="p-2 text-right text-amber-400">{fmt(monthlyParts)}</td>
                    <td className={`p-2 text-right ${monthlyProfit >= 0 ? 'text-emerald-300' : 'text-red-400'}`}>{fmt(monthlyProfit)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Tab: Preuzimanja po danu ── */}
      {activeTab === 'po_danu' && (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow-md">
          <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
            <h2 className="text-sm font-bold text-gray-300 uppercase tracking-wider">📊 Preuzimanja po danu</h2>
            <select
              value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}
              className="bg-gray-700 border border-gray-600 text-gray-200 text-xs rounded px-2 py-1 focus:outline-none focus:border-indigo-500"
            >
              {availableMonths.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          {dailyBreakdown.length === 0 ? (
            <p className="text-gray-500 text-xs text-center mt-2">Nema podataka za odabrani mjesec</p>
          ) : (
            <div className="rounded-lg border border-gray-700 overflow-hidden">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-gray-700/60 text-gray-400 text-[10px] uppercase">
                    <th className="p-2 w-6"></th>
                    <th className="p-2 whitespace-nowrap">Datum</th>
                    <th className="p-2 text-center whitespace-nowrap">Uređaja</th>
                    <th className="p-2 text-right whitespace-nowrap">Ukupna naplata</th>
                    <th className="p-2 text-right whitespace-nowrap">Troškovi</th>
                    <th className="p-2 text-right whitespace-nowrap">Neto zarada</th>
                  </tr>
                </thead>
                <tbody>
                  {dailyBreakdown.map(row => {
                    const isExpanded = expandedDays.has(row.date);
                    return (
                      <React.Fragment key={row.date}>
                        <tr
                          onClick={() => toggleDay(row.date)}
                          className={`border-t border-gray-700/50 cursor-pointer transition hover:bg-gray-700/50
                            ${row.date === today ? 'bg-indigo-900/20' : ''}
                            ${isExpanded ? 'bg-gray-700/40' : ''}`}
                        >
                          <td className="p-2">
                            {isExpanded
                              ? <ChevronDown className="w-3 h-3 text-indigo-400" />
                              : <ChevronRight className="w-3 h-3 text-gray-500" />}
                          </td>
                          <td className="p-2 font-mono text-gray-300 whitespace-nowrap">
                            {formatDate(row.date)}
                            {row.date === today && <span className="ml-1 text-[9px] text-indigo-400 font-bold">(danas)</span>}
                          </td>
                          <td className="p-2 text-center">
                            <span className="inline-flex items-center justify-center bg-indigo-900/50 text-indigo-300 font-bold rounded-full w-6 h-6 text-[11px]">
                              {row.count}
                            </span>
                          </td>
                          <td className="p-2 text-right text-green-400 font-semibold whitespace-nowrap">{fmt(row.revenue)}</td>
                          <td className="p-2 text-right text-amber-400 whitespace-nowrap">{fmt(row.parts)}</td>
                          <td className={`p-2 text-right font-bold whitespace-nowrap ${row.profit >= 0 ? 'text-emerald-300' : 'text-red-400'}`}>{fmt(row.profit)}</td>
                        </tr>
                        {isExpanded && (
                          <tr className="border-t border-indigo-800/40">
                            <td colSpan={6} className="p-0">
                              <div className="bg-gray-900/60 px-6 py-3">
                                <table className="w-full text-[11px] border-collapse">
                                  <thead>
                                    <tr className="text-gray-500 text-[10px] uppercase border-b border-gray-700/50">
                                      <th className="pb-1 pr-3 text-left">Nalog</th>
                                      <th className="pb-1 pr-3 text-left">Klijent</th>
                                      <th className="pb-1 pr-3 text-left">Uređaj</th>
                                      <th className="pb-1 pr-3 text-left">Serviser</th>
                                      <th className="pb-1 pr-3 text-left">Preuzeto</th>
                                      <th className="pb-1 text-right">Naplata</th>
                                      <th className="pb-1 text-right">Dijelovi</th>
                                      <th className="pb-1 text-right">Profit</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-800">
                                    {row.items.map(r => {
                                      const p = Number(r.customer_price) - Number(r.parts_cost);
                                      const serviser = r.closed_by ? (profilesMap[r.closed_by]?.full_name ?? '—') : '—';
                                      const preuzeo = r.picked_up_by ? (profilesMap[r.picked_up_by]?.full_name ?? '—') : '—';
                                      return (
                                        <tr key={r.id} className="hover:bg-gray-800/50 transition">
                                          <td className="py-1.5 pr-3 font-mono text-indigo-400 font-bold whitespace-nowrap">{r.order_id}</td>
                                          <td className="py-1.5 pr-3 text-gray-200 whitespace-nowrap">{r.client_name}</td>
                                          <td className="py-1.5 pr-3 text-gray-400 whitespace-nowrap">{r.device_model}</td>
                                          <td className="py-1.5 pr-3 text-blue-300 whitespace-nowrap">{serviser}</td>
                                          <td className="py-1.5 pr-3 text-purple-300 whitespace-nowrap">{preuzeo}</td>
                                          <td className="py-1.5 text-right text-green-400 font-semibold whitespace-nowrap">{Number(r.customer_price).toFixed(2)} €</td>
                                          <td className="py-1.5 text-right text-amber-400 whitespace-nowrap">{Number(r.parts_cost).toFixed(2)} €</td>
                                          <td className={`py-1.5 text-right font-semibold whitespace-nowrap ${p >= 0 ? 'text-emerald-300' : 'text-red-400'}`}>{p.toFixed(2)} €</td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                  <tr className="border-t-2 border-gray-600 bg-gray-700/30 font-bold text-gray-300">
                    <td className="p-2"></td>
                    <td className="p-2 text-xs text-gray-400 uppercase">Ukupno</td>
                    <td className="p-2 text-center text-indigo-300">{monthly.length}</td>
                    <td className="p-2 text-right text-green-400">{fmt(monthlyRevenue)}</td>
                    <td className="p-2 text-right text-amber-400">{fmt(monthlyParts)}</td>
                    <td className={`p-2 text-right ${monthlyProfit >= 0 ? 'text-emerald-300' : 'text-red-400'}`}>{fmt(monthlyProfit)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ── Sub-components ────────────────────────────────────────────────────────────

const StatCard: React.FC<{ label: string; value: string; color: string; small?: boolean }> = ({ label, value, color, small }) => (
  <div className="bg-gray-700/50 rounded-lg p-3 text-center border border-gray-600/50">
    <p className="text-gray-400 text-[10px] uppercase font-semibold mb-1">{label}</p>
    <p className={`font-bold ${small ? 'text-base' : 'text-lg'} ${color}`}>{value}</p>
  </div>
);

const RepairRow: React.FC<{ repair: Repair; showDate?: boolean; profilesMap: Record<string, Profile> }> = ({ repair: r, showDate, profilesMap }) => {
  const profit = Number(r.customer_price) - Number(r.parts_cost);
  const serviser = r.closed_by ? (profilesMap[r.closed_by]?.full_name ?? '—') : '—';
  const preuzeo = r.picked_up_by ? (profilesMap[r.picked_up_by]?.full_name ?? '—') : '—';
  return (
    <tr className="hover:bg-gray-700/30 transition">
      <td className="p-2 font-mono text-indigo-400 font-bold whitespace-nowrap">{r.order_id}</td>
      <td className="p-2 text-gray-200 whitespace-nowrap">{r.client_name}</td>
      <td className="p-2 text-gray-400 whitespace-nowrap">{r.device_model}</td>
      {showDate && <td className="p-2 text-gray-400 whitespace-nowrap">{formatDate(r.pickup_date)}</td>}
      <td className="p-2 text-blue-300 whitespace-nowrap">{serviser}</td>
      <td className="p-2 text-purple-300 whitespace-nowrap">{preuzeo}</td>
      <td className="p-2 text-right text-green-400 font-semibold whitespace-nowrap">{Number(r.customer_price).toFixed(2)} €</td>
      <td className="p-2 text-right text-amber-400 whitespace-nowrap">{Number(r.parts_cost).toFixed(2)} €</td>
      <td className={`p-2 text-right font-semibold whitespace-nowrap ${profit >= 0 ? 'text-emerald-300' : 'text-red-400'}`}>{profit.toFixed(2)} €</td>
    </tr>
  );
};

export default EarningsPanel;
