import React from 'react';
import type { Repair, Part, Complaint } from '@/types/types';

interface Props {
  repairs: Repair[];
  parts: Part[];
  complaints: Complaint[];
  isServiser: boolean;
  activeTab: string;
  totalUsers: number;
}

const StatsSection: React.FC<Props> = ({ repairs, parts, complaints, isServiser, activeTab, totalUsers }) => {
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  const parseDate = (d: string | null) => {
    if (!d) return new Date(0);
    const p = d.split('.');
    if (p.length === 3) return new Date(Number(p[2]), Number(p[1]) - 1, Number(p[0]));
    return new Date(d);
  };

  const totalEarnings = repairs
    .filter(r => r.status === 'Preuzeto')
    .reduce((s, r) => s + Number(r.customer_price), 0);

  const monthlyEarnings = repairs
    .filter(r => {
      if (r.status !== 'Preuzeto' || !r.pickup_date) return false;
      const d = parseDate(r.pickup_date);
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    })
    .reduce((s, r) => s + Number(r.customer_price), 0);

  const inventoryValue = parts.reduce((s, p) => s + Number(p.purchase_cost) * p.quantity, 0);
  const activeDevices = repairs.filter(r =>
    r.status === 'Dijagnostika' || r.status === 'U radu' || r.status === 'Čeka se dio'
  ).length;
  const waitingPickup = repairs.filter(r => r.status === 'Završeno').length;

  // Complaint counts
  const activeComplaints = complaints.filter(c =>
    c.status === 'Nova' || c.status === 'Čeka se dio' || c.status === 'Čeka se dostava' || c.status === 'Čeka se knjižno'
  ).length;
  const waitingPickupComplaints = complaints.filter(c =>
    c.status === 'Riješena' ||
    c.status === 'Odobrena zamjena' ||
    c.status === 'Odradjena popravka' ||
    c.status === 'Odobren povrat novca'
  ).length;

  // Inside osoblje tab: hide all stats
  if (activeTab === 'osoblje') return null;

  // Inside zarada tab: show earnings stats only
  if (activeTab === 'zarada') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <StatCard icon="💰" label="Ukupna Zarada" value={`${totalEarnings.toFixed(2)} €`} sub="*Zbroj svih naplaćenih popravki" valueClass="text-green-400" />
        <StatCard icon="📅" label="Zarada Ovaj Mjesec" value={`${monthlyEarnings.toFixed(2)} €`} sub="*Zarada u tekućem kalendarskom mjesecu" valueClass="text-blue-400" />
      </div>
    );
  }

  // Inside registracija tab: show total user count
  if (activeTab === 'registracija') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mb-6">
        <StatCard icon="👥" label="Ukupan Broj Korisnika" value={String(totalUsers)} sub="*Svi registrovani korisnici u sistemu" valueClass="text-purple-400" />
      </div>
    );
  }

  // Inside delovi tab: show only inventory value
  if (activeTab === 'delovi') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mb-6">
        <StatCard icon="📦" label="Vrijednost na Stanju" value={`${inventoryValue.toFixed(2)} €`} sub="*Količina x Nabavna cijena dijelova" valueClass="text-emerald-400" />
      </div>
    );
  }

  // Inside reklamacije tab: complaint-specific stats
  if (activeTab === 'reklamacije') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <StatCard icon="📋" label="Aktivne Reklamacije" value={String(activeComplaints)} sub="*Nova ili u obradi" valueClass="text-orange-400" />
        <StatCard icon="📦" label="Čeka Preuzimanje" value={String(waitingPickupComplaints)} sub="*Riješena, čeka preuzimanje od klijenta" valueClass="text-green-400" />
      </div>
    );
  }

  // Inside popravke tab: show only "Na Radnom Stolu"
  if (activeTab === 'popravke') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <StatCard icon="🛠️" label="Na Radnom Stolu" value={`${activeDevices} ${activeDevices === 1 ? 'uređaj' : 'uređaja'}`} sub="*Uređaji u radu ili dijagnostici" valueClass="text-indigo-400" />
        <StatCard icon="🟢" label="Čeka Preuzimanje" value={`${waitingPickup} ${waitingPickup === 1 ? 'uređaj' : 'uređaja'}`} sub="*Završeno, klijent nije preuzeo" valueClass="text-green-400" />
      </div>
    );
  }

  if (isServiser) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard icon="💰" label="Ukupna Zarada" value={`${totalEarnings.toFixed(2)} €`} sub="*Zbroj svih naplaćenih popravki" valueClass="text-green-400" />
        <StatCard icon="📅" label="Zarada Ovaj Mjesec" value={`${monthlyEarnings.toFixed(2)} €`} sub="*Zarada u tekućem kalendarskom mjesecu" valueClass="text-blue-400" />
        <StatCard icon="📦" label="Vrijednost na Stanju" value={`${inventoryValue.toFixed(2)} €`} sub="*Količina x Nabavna cijena dijelova" valueClass="text-emerald-400" />
        <StatCard icon="🛠️" label="Na Radnom Stolu" value={`${activeDevices} ${activeDevices === 1 ? 'uređaj' : 'uređaja'}`} sub="*Uređaji u radu ili dijagnostici" valueClass="text-indigo-400" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <StatCard icon="🛠️" label="Na Radnom Stolu" value={`${activeDevices} ${activeDevices === 1 ? 'uređaj' : 'uređaja'}`} sub="*Uređaji u radu ili dijagnostici" valueClass="text-indigo-400" />
      <StatCard icon="🟢" label="Čeka Preuzimanje" value={`${waitingPickup} ${waitingPickup === 1 ? 'uređaj' : 'uređaja'}`} sub="*Završeno, klijent nije preuzeo" valueClass="text-green-400" />
    </div>
  );
};

interface StatCardProps { icon: string; label: string; value: string; sub: string; valueClass: string; }
const StatCard: React.FC<StatCardProps> = ({ icon, label, value, sub, valueClass }) => (
  <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 shadow-md flex flex-col justify-between">
    <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">{icon} {label}</span>
    <span className={`text-2xl font-black mt-2 ${valueClass}`}>{value}</span>
    <span className="text-[10px] text-gray-500 mt-1">{sub}</span>
  </div>
);

export default StatsSection;
