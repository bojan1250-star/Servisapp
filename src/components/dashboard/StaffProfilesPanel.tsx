import React, { useMemo, useState } from 'react';
import type { Repair, Profile } from '@/types/types';
import { formatDate } from '@/lib/print';

interface Props {
  repairs: Repair[];
  profilesMap: Record<string, Profile>;
}

const fmt = (n: number) => n.toFixed(2) + ' €';

const ROLE_META: Record<string, { label: string; badge: string; border: string; dot: string; avatar: string }> = {
  serviser:    { label: 'Serviser',    badge: 'bg-indigo-900/60 text-indigo-300',   border: 'border-indigo-600/40',  dot: 'bg-indigo-400',  avatar: 'bg-indigo-700' },
  prodavac:    { label: 'Prodavac',    badge: 'bg-emerald-900/60 text-emerald-300', border: 'border-emerald-600/40', dot: 'bg-emerald-400', avatar: 'bg-emerald-700' },
  super_admin: { label: 'Super Admin', badge: 'bg-yellow-900/60 text-yellow-300',   border: 'border-yellow-600/40',  dot: 'bg-yellow-400',  avatar: 'bg-yellow-700' },
};

const STATUS_CLS: Record<string, string> = {
  'Preuzeto':     'bg-gray-700 text-green-300',
  'Završeno':     'bg-green-900/40 text-green-400',
  'Otkazano':     'bg-red-950 text-red-400',
  'U radu':       'bg-yellow-900/40 text-yellow-300',
  'Dijagnostika': 'bg-blue-900/40 text-blue-300',
  'Čeka se dio':  'bg-orange-900/40 text-orange-300',
};

const PAGE_SIZE = 10;

/* ── single staff member card ─────────────────────────────────── */
interface CardStats {
  created: number;
  closed: number;
  pickedUp: number;
  revenue: number;
  partsCost: number;
}

function buildStats(pid: string, repairs: Repair[]): CardStats {
  const closed = repairs.filter(r => r.closed_by === pid);
  return {
    created:  repairs.filter(r => r.created_by === pid).length,
    closed:   closed.length,
    pickedUp: repairs.filter(r => r.picked_up_by === pid).length,
    revenue:  closed.reduce((s, r) => s + Number(r.customer_price), 0),
    partsCost:closed.reduce((s, r) => s + Number(r.parts_cost), 0),
  };
}

const StaffProfilesPanel: React.FC<Props> = ({ repairs, profilesMap }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [repairPage, setRepairPage] = useState(1);
  const [detailTab, setDetailTab] = useState<'sve' | 'primio' | 'preuzeo' | 'zatvorio'>('sve');

  /* staff list: serviser + prodavac only */
  const staffList = useMemo(() =>
    Object.values(profilesMap)
      .filter(p => p.role === 'serviser' || p.role === 'prodavac')
      .sort((a, b) => {
        if (a.role !== b.role) return a.role === 'serviser' ? -1 : 1;
        return a.full_name.localeCompare(b.full_name);
      }),
    [profilesMap],
  );

  const selectedProfile = selectedId ? profilesMap[selectedId] : null;
  const allStats = useMemo(() => {
    const m: Record<string, CardStats> = {};
    staffList.forEach(p => { m[p.id] = buildStats(p.id, repairs); });
    return m;
  }, [staffList, repairs]);

  /* detail repairs filtered by tab */
  const detailRepairs = useMemo(() => {
    if (!selectedId) return [];
    let list: Repair[];
    if (detailTab === 'primio')   list = repairs.filter(r => r.created_by === selectedId);
    else if (detailTab === 'preuzeo') list = repairs.filter(r => r.picked_up_by === selectedId);
    else if (detailTab === 'zatvorio') list = repairs.filter(r => r.closed_by === selectedId);
    else list = repairs.filter(r =>
      r.created_by === selectedId || r.closed_by === selectedId || r.picked_up_by === selectedId
    );
    return list.sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''));
  }, [selectedId, repairs, detailTab]);

  const totalPages = Math.max(1, Math.ceil(detailRepairs.length / PAGE_SIZE));
  const pagedRepairs = detailRepairs.slice((repairPage - 1) * PAGE_SIZE, repairPage * PAGE_SIZE);

  const openProfile = (id: string) => { setSelectedId(id); setRepairPage(1); setDetailTab('sve'); };
  const switchTab = (t: typeof detailTab) => { setDetailTab(t); setRepairPage(1); };

  return (
    <div className="space-y-5">
      {/* header */}
      <div className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 flex items-center gap-3">
        <span className="text-2xl">👤</span>
        <div>
          <p className="text-gray-100 text-sm font-bold">Profili osoblja</p>
          <p className="text-gray-400 text-xs">Pregled aktivnosti i zarade servisera i prodavaca</p>
        </div>
      </div>

      {staffList.length === 0 ? (
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-10 text-center text-gray-500 text-sm">
          Nema registrovanih servisera ili prodavaca
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {staffList.map(p => {
            const s = allStats[p.id];
            const profit = s.revenue - s.partsCost;
            const meta = ROLE_META[p.role] ?? ROLE_META.prodavac;
            const isProdavac = p.role === 'prodavac';
            const isSelected = selectedId === p.id;

            return (
              <div
                key={p.id}
                onClick={() => openProfile(p.id)}
                className={`bg-gray-800 rounded-xl border p-4 cursor-pointer transition shadow-md hover:shadow-lg ${
                  isSelected ? `${meta.border} ring-1 ring-indigo-500` : 'border-gray-700 hover:border-gray-500'
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold text-white shrink-0 ${meta.avatar}`}>
                    {p.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-gray-100 text-sm truncate">{p.full_name}</p>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${meta.badge}`}>{meta.label}</span>
                  </div>
                  <div className={`ml-auto w-2 h-2 rounded-full shrink-0 ${meta.dot}`} />
                </div>

                {isProdavac ? (
                  /* prodavac card: focus on intake + pickup */
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="bg-gray-700/50 rounded-lg py-2">
                      <p className="text-[10px] text-gray-500 uppercase">Primio na servis</p>
                      <p className="text-indigo-300 font-bold">{s.created}</p>
                    </div>
                    <div className="bg-gray-700/50 rounded-lg py-2">
                      <p className="text-[10px] text-gray-500 uppercase">Označio Preuzeto</p>
                      <p className="text-emerald-300 font-bold">{s.pickedUp}</p>
                    </div>
                    <div className="col-span-2 bg-gray-700/50 rounded-lg py-2">
                      <p className="text-[10px] text-gray-500 uppercase">Zatvorio naloga</p>
                      <p className="text-green-300 font-bold">{s.closed}</p>
                    </div>
                  </div>
                ) : (
                  /* serviser card: focus on work + earnings */
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="bg-gray-700/50 rounded-lg py-2">
                      <p className="text-[10px] text-gray-500 uppercase">Kreirao</p>
                      <p className="text-indigo-300 font-bold">{s.created}</p>
                    </div>
                    <div className="bg-gray-700/50 rounded-lg py-2">
                      <p className="text-[10px] text-gray-500 uppercase">Zatvorio</p>
                      <p className="text-green-300 font-bold">{s.closed}</p>
                    </div>
                    <div className="bg-gray-700/50 rounded-lg py-2">
                      <p className="text-[10px] text-gray-500 uppercase">Prihod</p>
                      <p className="text-green-400 font-bold text-xs">{fmt(s.revenue)}</p>
                    </div>
                    <div className="bg-gray-700/50 rounded-lg py-2">
                      <p className="text-[10px] text-gray-500 uppercase">Profit</p>
                      <p className={`font-bold text-xs ${profit >= 0 ? 'text-emerald-300' : 'text-red-400'}`}>{fmt(profit)}</p>
                    </div>
                  </div>
                )}
                <p className="text-[10px] text-gray-600 mt-3 text-right">
                  Registrovan: {formatDate(p.created_at)}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* ── detail panel ─────────────────────────────────────── */}
      {selectedProfile && (() => {
        const s = allStats[selectedProfile.id];
        const profit = s.revenue - s.partsCost;
        const meta = ROLE_META[selectedProfile.role] ?? ROLE_META.prodavac;
        const isProdavac = selectedProfile.role === 'prodavac';

        return (
          <div className="bg-gray-800 border border-gray-600 rounded-xl shadow-lg overflow-hidden">
            {/* detail header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-700 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold text-white ${meta.avatar}`}>
                  {selectedProfile.full_name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-gray-100 font-bold text-base">{selectedProfile.full_name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${meta.badge}`}>{meta.label}</span>
                    <span className="text-[10px] text-gray-500">Registrovan: {formatDate(selectedProfile.created_at)}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                className="text-gray-500 hover:text-gray-300 text-xs px-2 py-1 bg-gray-700 rounded transition"
              >✕ Zatvori</button>
            </div>

            {/* summary bar */}
            {(() => {
              const items: { label: string; value: string; color: string }[] = isProdavac ? [
                { label: 'Primio na servis',  value: String(s.created),  color: 'text-indigo-300' },
                { label: 'Označio Preuzeto',  value: String(s.pickedUp), color: 'text-emerald-300' },
                { label: 'Zatvorio naloga',   value: String(s.closed),   color: 'text-green-300' },
              ] : [
                { label: 'Kreirao naloga',    value: String(s.created),  color: 'text-indigo-300' },
                { label: 'Zatvorio naloga',   value: String(s.closed),   color: 'text-green-300' },
                { label: 'Ukupan prihod',     value: fmt(s.revenue),     color: 'text-green-400' },
                { label: 'Troškovi dijelova', value: fmt(s.partsCost),   color: 'text-amber-400' },
                { label: 'Neto profit',       value: fmt(profit),        color: profit >= 0 ? 'text-emerald-300' : 'text-red-400' },
              ];
              return (
                <div className={`grid gap-px bg-gray-700 ${isProdavac ? 'grid-cols-3' : 'grid-cols-2 md:grid-cols-5'}`}>
                  {items.map(item => (
                    <div key={item.label} className="bg-gray-800 px-4 py-3 text-center">
                      <p className="text-[10px] text-gray-500 uppercase mb-1">{item.label}</p>
                      <p className={`font-bold text-sm ${item.color}`}>{item.value}</p>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* filter tabs */}
            <div className="flex gap-1 px-4 pt-4 border-b border-gray-700 pb-0 flex-wrap">
              {([
                { key: 'sve',      label: `Sve (${repairs.filter(r => r.created_by === selectedId || r.closed_by === selectedId || r.picked_up_by === selectedId).length})` },
                { key: 'primio',   label: `Primio na servis (${s.created})` },
                { key: 'preuzeo',  label: `Označio Preuzeto (${s.pickedUp})` },
                ...(!isProdavac ? [{ key: 'zatvorio', label: `Zatvorio (${s.closed})` }] : []),
              ] as { key: typeof detailTab; label: string }[]).map(t => (
                <button
                  key={t.key}
                  onClick={() => switchTab(t.key)}
                  className={`px-3 py-1.5 text-[11px] font-semibold rounded-t transition ${
                    detailTab === t.key
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                  }`}
                >{t.label}</button>
              ))}
            </div>

            {/* repairs table */}
            <div className="p-4">
              {detailRepairs.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-6">Nema naloga za ovaj filter</p>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="border-b border-gray-700 text-gray-500 text-[10px] uppercase">
                          <th className="p-2">#</th>
                          <th className="p-2">Nalog</th>
                          <th className="p-2">Klijent</th>
                          <th className="p-2">Uređaj</th>
                          <th className="p-2">Status</th>
                          <th className="p-2">Datum prijema</th>
                          <th className="p-2">Datum preuzimanja</th>
                          <th className="p-2">Uloga</th>
                          {!isProdavac && <th className="p-2 text-right">Prihod</th>}
                          {!isProdavac && <th className="p-2 text-right">Profit</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-700/60">
                        {pagedRepairs.map((r, i) => {
                          const isCreator  = r.created_by === selectedId;
                          const isCloser   = r.closed_by === selectedId;
                          const isPickedUp = r.picked_up_by === selectedId;
                          const profit = Number(r.customer_price) - Number(r.parts_cost);
                          return (
                            <tr key={r.id} className="hover:bg-gray-700/30 transition">
                              <td className="p-2 text-gray-600 font-mono text-[10px]">{(repairPage - 1) * PAGE_SIZE + i + 1}</td>
                              <td className="p-2 font-mono text-indigo-400 font-bold whitespace-nowrap">{r.order_id}</td>
                              <td className="p-2 text-gray-200 whitespace-nowrap">{r.client_name}</td>
                              <td className="p-2 text-gray-400 whitespace-nowrap">{r.device_model}</td>
                              <td className="p-2 whitespace-nowrap">
                                <span className={`text-[10px] px-1.5 py-0.5 rounded ${STATUS_CLS[r.status] ?? 'bg-gray-700 text-gray-300'}`}>
                                  {r.status}
                                </span>
                              </td>
                              <td className="p-2 text-gray-500 whitespace-nowrap">{formatDate(r.intake_date)}</td>
                              <td className="p-2 text-gray-500 whitespace-nowrap">{r.pickup_date ? formatDate(r.pickup_date) : '—'}</td>
                              <td className="p-2 whitespace-nowrap">
                                <div className="flex gap-1 flex-wrap">
                                  {isCreator  && <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-900/50 text-indigo-300">Primio</span>}
                                  {isPickedUp && <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-900/50 text-emerald-300">Preuzeto</span>}
                                  {isCloser   && <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-900/50 text-green-300">Zatvorio</span>}
                                </div>
                              </td>
                              {!isProdavac && (
                                <td className="p-2 text-right text-green-400 font-semibold whitespace-nowrap">
                                  {isCloser ? `${Number(r.customer_price).toFixed(2)} €` : '—'}
                                </td>
                              )}
                              {!isProdavac && (
                                <td className={`p-2 text-right font-semibold whitespace-nowrap ${isCloser ? (profit >= 0 ? 'text-emerald-300' : 'text-red-400') : 'text-gray-600'}`}>
                                  {isCloser ? `${profit.toFixed(2)} €` : '—'}
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-700">
                      <button
                        onClick={() => setRepairPage(p => Math.max(1, p - 1))}
                        disabled={repairPage === 1}
                        className="text-[11px] px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded disabled:opacity-40 disabled:cursor-not-allowed"
                      >← Prethodna</button>
                      <span className="text-[11px] text-gray-400">
                        Stranica {repairPage} od {totalPages} <span className="text-gray-600">({detailRepairs.length} naloga)</span>
                      </span>
                      <button
                        onClick={() => setRepairPage(p => Math.min(totalPages, p + 1))}
                        disabled={repairPage === totalPages}
                        className="text-[11px] px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded disabled:opacity-40 disabled:cursor-not-allowed"
                      >Sljedeća →</button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default StaffProfilesPanel;
