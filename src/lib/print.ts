import type { Repair, Complaint } from '@/types/types';

const LOGO_URL = 'https://miaoda-conversation-file.s3cdn.medo.dev/user-cmo6pc3xooow/app-cmo6tpymdywx/20260705/image_1783272522687.png';

async function toDataUrl(url: string): Promise<string> {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    return url; // fallback to original URL
  }
}

export async function printRevers(r: Repair) {
  const printBox = document.getElementById('printSection');
  if (!printBox) return;

  const logoSrc = await toDataUrl(LOGO_URL);
  const isFinished = r.status === 'Završeno' || r.status === 'Preuzeto';

  printBox.innerHTML = `
    <div style="font-family: 'Inter', sans-serif; max-width: 750px; margin: 0 auto; padding: 24px; color: black; background: white; font-size: 13px; line-height: 1.5;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid black; padding-bottom: 16px; margin-bottom: 24px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <img src="${logoSrc}" alt="PC Gamer" style="height: 48px; width: auto;" />
          <div>
            <h1 style="margin:0; font-size: 20px; font-weight: 900; text-transform: uppercase; letter-spacing: -0.5px;">Radni Nalog / Revers</h1>
            <div style="font-size: 11px; color: #555; margin-top: 4px;">PC Gamer | Podgorica | Tel: 06X-XXX-XXX</div>
          </div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 18px; font-weight: 900; font-family: monospace;">${r.order_id || 'N/A'}</div>
          <div style="font-size: 11px; color: #555;">Datum prijema: ${formatDate(r.intake_date)}</div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
        <div style="border: 1px solid #ccc; padding: 16px; border-radius: 4px;">
          <h3 style="margin: 0 0 8px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #555; border-bottom: 1px solid #eee; padding-bottom: 4px;">Podaci o korisniku</h3>
          <div style="margin-top: 6px;"><span style="color:#777; display:inline-block; width:80px;">Klijent:</span> <strong>${r.client_name}</strong></div>
          <div><span style="color:#777; display:inline-block; width:80px;">Telefon:</span> <span style="font-family:monospace;">${r.phone}</span></div>
          <div><span style="color:#777; display:inline-block; width:80px;">E-mail:</span> ${r.email || '-'}</div>
          ${r.address ? `<div><span style="color:#777; display:inline-block; width:80px;">Adresa:</span> ${r.address}</div>` : ''}
          ${r.branch ? `<div><span style="color:#777; display:inline-block; width:80px;">Radnja:</span> <strong>${r.branch}</strong></div>` : ''}
        </div>
        <div style="border: 1px solid #ccc; padding: 16px; border-radius: 4px;">
          <h3 style="margin: 0 0 8px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #555; border-bottom: 1px solid #eee; padding-bottom: 4px;">Podaci o uredjaju</h3>
          <div style="margin-top: 6px;"><span style="color:#777; display:inline-block; width:80px;">Uredjaj:</span> <strong>${r.device_model}</strong></div>
          <div><span style="color:#777; display:inline-block; width:80px;">Ser. broj:</span> <span style="font-family:monospace; font-weight:bold;">${r.serial_number}</span></div>
          <div><span style="color:#777; display:inline-block; width:80px;">Status:</span> <strong>${r.status}</strong></div>
          ${r.accessories ? `<div style="margin-top:6px;"><span style="color:#777; display:inline-block; width:80px;">Oprema:</span> ${r.accessories}</div>` : ''}
        </div>
      </div>

      <div style="border: 1px solid #ccc; padding: 16px; border-radius: 4px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 8px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #555;">Opis prijavljenog kvara</h3>
        <div style="background:#f9f9f9; border: 1px dashed #ccc; padding:10px; border-radius:4px; min-height:50px; margin-bottom: 12px;">${r.fault_description}</div>
        ${r.intake_note ? `
          <h3 style="margin: 0 0 8px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #555;">Napomena pri prijemu</h3>
          <div style="background:#f0f4ff; border: 1px dashed #aab; padding:10px; border-radius:4px; min-height:30px; margin-bottom: 12px;">${r.intake_note}</div>
        ` : ''}
        ${isFinished ? `
          <h3 style="margin: 0 0 8px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #1a7a3a;">Izvršeni radovi u servisu</h3>
          <div style="background:#f0fff4; border: 1px dashed #6ee7a0; padding:10px; border-radius:4px; min-height:50px; margin-bottom: 16px;">${r.work_notes || '-'}</div>
          <div style="display:flex; justify-content:space-between; align-items:center; background:#111; color:white; padding:14px 16px; border-radius:4px;">
            <span style="font-size:11px; text-transform:uppercase; letter-spacing:1px; color:#aaa;">Ukupan iznos za plaćanje:</span>
            <span style="font-size:22px; font-weight:900; font-family:monospace;">${Number(r.customer_price).toFixed(2)} €</span>
          </div>
        ` : `
          <div style="background:#fffbeb; border: 1px solid #fde68a; padding:10px; border-radius:4px; font-size:11px; color:#555;">
            * Uređaj je primljen na inicijalnu dijagnostiku. Okvirna cijena i specifikacija popravke biće predočeni klijentu nakon pregleda.
          </div>
        `}
      </div>

      <div style="font-size:10px; color:#666; border-top: 1px solid #eee; padding-top:12px; margin-bottom:60px; line-height:1.6;">
        <strong style="font-size:10px; color:#333; text-transform:uppercase;">Uslovi servisa i obaveze klijenta:</strong><br/>
        1. Servis ne snosi odgovornost za podatke i snimljene pozicije (Save Games) na skladišnim memorijama uređaja.<br/>
        2. Garancija se odnosi isključivo na ugrađene komponente i radove eksplicitno navedene na servisnoj specifikaciji.<br/>
        3. Krajnji rok za preuzimanje servisiranog uređaja iznosi 45 dana od datuma obavještenja. Nakon isteka tog roka, servis zadržava pravo postupanja sa uređajem radi namirenja troškova.
      </div>

      <div style="display:flex; justify-content:space-between; padding-top:16px;">
        <div style="width:200px; border-top:1px solid black; text-align:center; padding-top:8px; font-size:11px; color:#555;">Uređaj zaprimio (M.P.)</div>
        <div style="width:200px; border-top:1px solid black; text-align:center; padding-top:8px; font-size:11px; color:#555;">Potpis klijenta / Saglasnost</div>
      </div>
    </div>`;

  window.print();
}


export async function printComplaintRevers(c: Complaint) {
  const printBox = document.getElementById('printSection');
  if (!printBox) return;

  const logoSrc = await toDataUrl(LOGO_URL);
  const isResolved = c.status === 'Riješena' || c.status === 'Preuzeto';
  const statusColor = '#555';

  printBox.innerHTML = `
    <div style="font-family: 'Inter', sans-serif; max-width: 750px; margin: 0 auto; padding: 24px; color: black; background: white; font-size: 13px; line-height: 1.5;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid black; padding-bottom: 16px; margin-bottom: 24px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <img src="${logoSrc}" alt="PC Gamer" style="height: 48px; width: auto;" />
          <div>
            <h1 style="margin:0; font-size: 20px; font-weight: 900; text-transform: uppercase; letter-spacing: -0.5px;">Revers Reklamacije</h1>
            <div style="font-size: 11px; color: #555; margin-top: 4px;">PC Gamer | Podgorica | Tel: 06X-XXX-XXX</div>
          </div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 18px; font-weight: 900; font-family: monospace;">${c.order_id || 'N/A'}</div>
          <div style="font-size: 11px; color: #555;">Datum prijema: ${formatDate(c.intake_date)}</div>
          ${c.status !== 'Nova' ? `<div style="font-size: 12px; font-weight: 700; color: ${statusColor}; margin-top:2px;">${c.status}</div>` : ''}
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
        <div style="border: 1px solid #ccc; padding: 16px; border-radius: 4px;">
          <h3 style="margin: 0 0 8px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #555; border-bottom: 1px solid #eee; padding-bottom: 4px;">Podaci o korisniku</h3>
          <div style="margin-top: 6px;"><span style="color:#777; display:inline-block; width:80px;">Klijent:</span> <strong>${c.client_name}</strong></div>
          <div><span style="color:#777; display:inline-block; width:80px;">Telefon:</span> <span style="font-family:monospace;">${c.phone}</span></div>
          <div><span style="color:#777; display:inline-block; width:80px;">E-mail:</span> ${c.email || '-'}</div>
          ${c.address ? `<div><span style="color:#777; display:inline-block; width:80px;">Adresa:</span> ${c.address}</div>` : ''}
          ${c.branch ? `<div><span style="color:#777; display:inline-block; width:80px;">Radnja:</span> <strong>${c.branch}</strong></div>` : ''}
        </div>
        <div style="border: 1px solid #ccc; padding: 16px; border-radius: 4px;">
          <h3 style="margin: 0 0 8px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #555; border-bottom: 1px solid #eee; padding-bottom: 4px;">Podaci o uredjaju</h3>
          <div style="margin-top: 6px;"><span style="color:#777; display:inline-block; width:80px;">Uredjaj:</span> <strong>${c.device_model}</strong></div>
          <div><span style="color:#777; display:inline-block; width:80px;">Ser. broj:</span> <span style="font-family:monospace; font-weight:bold;">${c.serial_number}</span></div>
          ${c.accessories ? `<div style="margin-top:6px;"><span style="color:#777; display:inline-block; width:80px;">Oprema:</span> ${c.accessories}</div>` : ''}
        </div>
      </div>

      ${(c.purchase_date || c.invoice_number || c.authorized_service) ? `
      <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin-bottom: 20px;">
        <div style="border: 1px solid #ccc; padding: 14px; border-radius: 4px;">
          <h3 style="margin: 0 0 6px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #555; border-bottom: 1px solid #eee; padding-bottom: 4px;">Datum Kupovine</h3>
          <div style="font-family:monospace; font-weight:700; font-size:13px;">${c.purchase_date ? formatDate(c.purchase_date) : '—'}</div>
        </div>
        <div style="border: 1px solid #ccc; padding: 14px; border-radius: 4px;">
          <h3 style="margin: 0 0 6px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #555; border-bottom: 1px solid #eee; padding-bottom: 4px;">Broj Računa</h3>
          <div style="font-family:monospace; font-weight:700; font-size:13px;">${c.invoice_number || '—'}</div>
        </div>
        <div style="border: 1px solid #ccc; padding: 14px; border-radius: 4px;">
          <h3 style="margin: 0 0 6px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #555; border-bottom: 1px solid #eee; padding-bottom: 4px;">Ovlašteni Servis</h3>
          <div style="font-weight:600; font-size:13px;">${c.authorized_service || '—'}</div>
        </div>
      </div>` : ''}

      <div style="border: 1px solid #ccc; padding: 16px; border-radius: 4px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 8px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #555;">Opis reklamacije</h3>
        <div style="background:#fff8f0; border: 1px dashed #f59e0b; padding:10px; border-radius:4px; min-height:50px; margin-bottom: 12px;">${c.complaint_description}</div>
        ${c.intake_note ? `
          <h3 style="margin: 0 0 8px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #555;">Napomena pri prijemu</h3>
          <div style="background:#f0f4ff; border: 1px dashed #aab; padding:10px; border-radius:4px; min-height:30px; margin-bottom: 12px;">${c.intake_note}</div>
        ` : ''}
        ${isResolved ? `
          <h3 style="margin: 0 0 8px; font-size: 10px; font-weight: 700; text-transform: uppercase; color: ${statusColor};">Rješenje reklamacije — ${c.status}</h3>
          <div style="background:#f0fff4; border: 1px dashed #6ee7a0; padding:10px; border-radius:4px; min-height:40px;">${c.resolution_notes || '-'}</div>
          ${c.resolution_date ? `<div style="margin-top:8px; font-size:11px; color:#555;">Datum zatvaranja: ${formatDate(c.resolution_date)}</div>` : ''}
        ` : `
          <div style="background:#fffbeb; border: 1px solid #fde68a; padding:10px; border-radius:4px; font-size:11px; color:#555;">
            * Reklamacija je primljena i evidentirana. Klijent će biti obaviješten o ishodu reklamacije.
          </div>
        `}
      </div>

      <div style="font-size:10px; color:#666; border-top: 1px solid #eee; padding-top:12px; margin-bottom:60px; line-height:1.6;">
        <strong style="font-size:10px; color:#333; text-transform:uppercase;">Uslovi reklamacije:</strong><br/>
        1. Reklamacija se prihvata isključivo uz priloženi revers i dokaz o kupovini.<br/>
        2. Rok za obradu reklamacije je 15 dana od datuma prijema.<br/>
        3. U slučaju prihvatanja reklamacije, vrši se popravka, zamjena uređaja ili povrat sredstava po dogovoru.
      </div>

      <div style="display:flex; justify-content:space-between; padding-top:16px;">
        <div style="width:200px; border-top:1px solid black; text-align:center; padding-top:8px; font-size:11px; color:#555;">Reklamaciju primio (M.P.)</div>
        <div style="width:200px; border-top:1px solid black; text-align:center; padding-top:8px; font-size:11px; color:#555;">Potpis klijenta</div>
      </div>
    </div>`;

  window.print();
}

// Format ISO datetime or legacy DD.MM.YYYY to display format DD.MM.YYYY HH:MM
export function formatDate(d: string | null | undefined): string {
  if (!d) return '-';
  // Legacy display format DD.MM.YYYY (no time component)
  if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(d)) return d;
  // ISO format: YYYY-MM-DD... (date-only or full datetime)
  if (/^\d{4}-\d{2}-\d{2}/.test(d)) {
    const dt = new Date(d);
    if (isNaN(dt.getTime())) {
      const [y, m, day] = d.split('-');
      return `${day}.${m}.${y}`;
    }
    const day = String(dt.getDate()).padStart(2, '0');
    const month = String(dt.getMonth() + 1).padStart(2, '0');
    const year = dt.getFullYear();
    const hours = String(dt.getHours()).padStart(2, '0');
    const minutes = String(dt.getMinutes()).padStart(2, '0');
    return `${day}.${month}.${year} ${hours}:${minutes}`;
  }
  return d;
}
