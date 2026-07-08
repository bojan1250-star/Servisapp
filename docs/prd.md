# Zahtevi za Aplikaciju

## 1. Pregled Aplikacije

**Naziv Aplikacije**: Servis Konzola Dashboard

**Opis**: Web sistem za upravljanje servisom gaming konzola i uređaja. Sistem omogućava praćenje servisnih naloga od prijema do preuzimanja, upravljanje zalihama dijelova, generisanje obavještenja za klijente i finansijsko izvještavanje. Sistem podržava kontrolu pristupa zasnovanu na ulogama (Serviser i Prodavac).

---

## 2. Korisnici i Scenariji Korišćenja

**Ciljni Korisnici**: Radnici servisa (serviseri, prodavci, menadžeri)

**Uloge Korisnika**:

1. **Serviser** (Technician)
   - Pun pristup svim funkcijama sistema
   - Može kreirati naloge, mijenjati statuse, zatvarati naloge, upravljati dijelovima, pregledati arhivu, brisati naloge
   - Vidi sve finansijske podatke i statistike

2. **Prodavac** (Sales/Receptionist)
   - Ograničen pristup
   - Može SAMO: zaprimiti novi uređaj (kreirati nalog) i označiti uređaj kao preuzet
   - NE može: mijenjati status u Završeno, editovati cijene, upravljati dijelovima, brisati naloge
   - Ne vidi tab Evidencija Dijelova
   - Ne vidi finansijske podatke (cijene dijelova, zarade)

**Osnovni Scenariji**:
- Prijava u sistem sa email i lozinkom
- Registracija novih servisnih naloga pri prijemu uređaja
- Praćenje napretka popravke i ažuriranje statusa naloga
- Upravljanje zalihama dijelova (samo Serviser)
- Obavještavanje klijenata o završenim popravkama (samo Serviser)
- Evidentiranje preuzimanja uređaja i arhiviranje naloga
- Praćenje zarade i vrijednosti zaliha (samo Serviser)

---

## 3. Struktura Stranica i Opis Funkcionalnosti

### Struktura Stranica
```
Aplikacija
├── Stranica za Prijavu
├── Glavni Dashboard
│   ├── Navigacioni Bar (ime radnika, uloga, odjava)
│   ├── Tab 1: Popravke
│   │   ├── Sekcija Statistika
│   │   ├── Forma Novi Servisni Nalog
│   │   ├── Tabela Aktivnih Servisa
│   │   ├── Tabela Završenih
│   │   └── Tabela Arhiva
│   └── Tab 2: Evidencija Dijelova (samo Serviser)
│       ├── Forma za Dodavanje Dijela
│       └── Tabela Magacina
└── Modali
    ├── Modal za Završavanje Popravke
    ├── Modal za Obavještenje
    ├── Modal za Pregled Naloga
    ├── Modal za Potvrdu Preuzimanja
    └── Modal za Štampanje Reversa
```

### 3.1 Stranica za Prijavu

**Polja Forme**:
- Email (obavezno)
- Lozinka (obavezno)
- Dugme Prijavi se

**Funkcionalnost**:
- Autentifikacija korisnika kroz Supabase Auth
- Nakon uspješne prijave, sistem učitava ulogu korisnika iz tabele profiles
- Preusmeravanje na Glavni Dashboard

### 3.2 Navigacioni Bar

**Prikaz**:
- Naziv aplikacije: Servis Konzola Dashboard
- Ime prijavljenog radnika
- Oznaka uloge (Serviser ili Prodavac)
- Dugme Odjavi se

**Funkcionalnost**:
- Dugme Odjavi se prekida sesiju i vraća korisnika na stranicu za prijavu

### 3.3 Tab 1: Popravke

#### 3.3.1 Sekcija Statistika

**Za Servisera - prikazuje četiri metrike**:
- 💰 Ukupna Zarada: zbir customer_price za sve naloge sa statusom Preuzeto
- 📅 Zarada Ovaj Mjesec: zbir customer_price za naloge preuzete u junu 2026
- 📦 Vrijednost na Stanju: zbir (purchase_cost × quantity) za sve dijelove
- 🛠️ Na Radnom Stolu: broj naloga sa statusom Dijagnostika, U radu ili Čeka se dio

**Za Prodavca - prikazuje dvije metrike**:
- 🛠️ Na Radnom Stolu: broj naloga sa statusom Dijagnostika, U radu ili Čeka se dio
- 🟢 Čeka preuzimanje: broj naloga sa statusom Završeno

#### 3.3.2 Forma Novi Servisni Nalog

**Dostupnost**: Serviser i Prodavac

**Polja Forme**:
- Ime i Prezime Klijenta (obavezno)
- Broj Telefona (obavezno)
- E-mail (opciono)
- Uređaj / Model (obavezno)
- Serijski Broj / SN (obavezno)
- Prijavljeni Kvar (obavezno, textarea)
- Početni Status (dropdown: Dijagnostika / U radu / Čeka se dio)

**Funkcionalnost po submitovanju**:
- Auto-generisanje order_id u formatu RN-101, RN-102, RN-103...
- Bilježenje intake_date kao trenutni datum (2026-06-27)
- Čuvanje naloga u tabelu repairs sa izabranim početnim statusom
- Bilježenje created_by kao ID prijavljenog korisnika
- Otvaranje Modala za Štampanje Reversa

#### 3.3.3 Tabela Aktivnih Servisa

**Prikazuje naloge sa statusom**: Dijagnostika, U radu ili Čeka se dio

**Kolone**:
- Nalog/Datum: order_id i intake_date
- Klijent & Uređaj: client_name i device_model
- Opis kvara: fault_description
- Status: inline dropdown za promjenu statusa (Dijagnostika / U radu / Čeka se dio / Završeno)
- Akcije: Dugme Pregled (otvara Modal za Pregled Naloga), Dugme Štampaj (otvara Modal za Štampanje Reversa)

**Pravila pristupa**:
- Prodavac: ne može mijenjati status, dropdown je onemogućen
- Serviser: može mijenjati status
- Kada Serviser promijeni status u Završeno: otvara se Modal za Završavanje Popravke

#### 3.3.4 Tabela Završenih

**Prikazuje naloge sa statusom**: Završeno

**Kolone**:
- Nalog: order_id
- Klijent/Uređaj: client_name i device_model
- Urađeno u servisu: work_notes
- Cijena: customer_price u € formatu (vidljivo samo Serviseru, Prodavac ne vidi ovu kolonu)
- Akcije: Dugme Preuzeto (otvara Modal za Potvrdu Preuzimanja), Dugme Pregled, Dugme Štampaj

**Pravila pristupa**:
- Dugme Preuzeto: dostupno i Serviseru i Prodavcu
- Kolona Cijena: vidljiva samo Serviseru

#### 3.3.5 Tabela Arhiva

**Prikazuje naloge sa statusom**: Preuzeto ili Otkazano

**Kolone**:
- Nalog/Datum: order_id, intake_date, pickup_date
- Klijent/Uređaj: client_name i device_model
- Istorija rada: fault_description + work_notes
- Status: bedž koji prikazuje Preuzeto ili Otkazano
- Finansije: parts_cost (amber boja, oznaka interno) i customer_price (zelena boja) - vidljivo samo Serviseru
- Akcije: Dugme Pregled, Dugme Obriši (uklanja nalog iz baze - samo Serviser)

**Pravila pristupa**:
- Prodavac: ne vidi kolonu Finansije
- Prodavac: ne vidi Dugme Obriši

### 3.4 Tab 2: Evidencija Dijelova

**Dostupnost**: SAMO Serviser (tab nije vidljiv Prodavcu)

#### 3.4.1 Forma za Dodavanje Dijela

**Polja Forme**:
- Naziv Dijela (obavezno)
- Platforma i Revizija (obavezno, npr. PS5 BDM-020)
- Količina (obavezno, broj)
- Lokacija (Polica) (obavezno)
- Nabavna Cijena (obavezno, € decimalni broj)
- Sa Ugradnjom (obavezno, € decimalni broj)

**Funkcionalnost po submitovanju**:
- Auto-generisanje part_id u formatu PART-1001, PART-1002...
- Čuvanje dijela u tabelu parts
- Brisanje sadržaja polja forme

#### 3.4.2 Tabela Magacina

**Prikazuje sve dijelove iz tabele parts**

**Kolone**:
- ID: part_id
- Dio/Modeli: name i platform_revision
- Količina: trenutna količina sa + i - dugmadima za podešavanje (crveno označavanje ako količina ≤ 2)
- Lokacija: shelf_location
- Nabavna: purchase_cost u € formatu
- Sa Ugradnjom: installation_price u € formatu
- Akcija: Dugme Obriši (uklanja dio iz baze)

### 3.5 Modali

#### 3.5.1 Modal za Završavanje Popravke

**Dostupnost**: SAMO Serviser

**Polja**:
- Šta je urađeno / Zamijenjeni dijelovi (obavezno, textarea za work_notes)
- Cijena dijelova (decimalno polje za parts_cost, amber boja, oznaka interno)
- Konačna Cijena za kupca (decimalno polje za customer_price, zelena boja)

**Funkcionalnost po submitovanju**:
- Ažuriranje naloga sa work_notes, parts_cost, customer_price
- Promjena statusa u Završeno
- Zatvaranje modala i otvaranje Modala za Obavještenje

#### 3.5.2 Modal za Obavještenje

**Dostupnost**: SAMO Serviser

**Auto-generisani tekstovi**:
- SMS tekst: \"Vaš uređaj [device_model] (Nalog [order_id]) je spreman za preuzimanje. Kontaktirajte nas na [telefon servisa]. Hvala!\"
- Email tekst: \"Poštovani/a [client_name], Vaš uređaj [device_model] (SN: [serial_number]) je popravljen i spreman za preuzimanje. Broj naloga: [order_id]. Ukupno: €[customer_price]. Molimo posetite nas tokom radnog vremena. Srdačan pozdrav, [Naziv Servisa]\"

**Napomena**: Cijena dijelova (parts_cost) NIJE vidljiva u poruci za klijenta

**Akcije**:
- Dugmad Kopiraj u Clipboard za SMS i Email tekstove
- Dugme SMS Link (otvara SMS aplikaciju sa popunjenim tekstom na phone broj)
- Dugme Email Link (otvara email klijent sa popunjenim subject i body na email adresu)

#### 3.5.3 Modal za Pregled Naloga

**Prikazuje kompletne informacije o nalogu**:
- Bedž statusa
- Datum prijema: intake_date
- Podaci o klijentu: client_name, phone, email
- Podaci o uređaju: device_model, serial_number
- Opis kvara: fault_description
- Urađeno u servisu: work_notes (ako je status Završeno, Preuzeto ili Otkazano)
- Cijena dijelova: parts_cost u amber boji (ako je status Završeno, Preuzeto ili Otkazano) - vidljivo samo Serviseru
- Konačna cijena: customer_price u zelenoj boji (ako je status Završeno, Preuzeto ili Otkazano) - vidljivo samo Serviseru
- Dugme Štampaj Revers (otvara Modal za Štampanje Reversa)

**Pravila pristupa**:
- Prodavac ne vidi finansijske podatke (parts_cost i customer_price)

#### 3.5.4 Modal za Potvrdu Preuzimanja

**Dostupnost**: Serviser i Prodavac

**Poruka potvrde**: \"Da li ste sigurni da je klijent preuzeo uređaj [order_id]?\"

**Akcije**:
- Dugme Otkaži (zatvara modal)
- Dugme Potvrdi:
  - Bilježi pickup_date kao trenutni datum (2026-06-27)
  - Promjena statusa u Preuzeto
  - Premještanje naloga u Tabelu Arhiva
  - Zatvaranje modala

#### 3.5.5 Modal za Štampanje Reversa

**Generiše dokument reversa za štampanje sa**:
- Zaglavlje servisa: naziv servisa, grad, broj telefona
- Broj naloga (order_id) i datum prijema (intake_date)
- Blok podataka o klijentu: client_name, phone, email
- Blok podataka o uređaju: device_model, serial_number
- Opis kvara: fault_description
- Urađeni radovi: work_notes (ako je nalog završen)
- Ukupna cijena: customer_price (ako je nalog završen)
- Uvjeti servisa: standardni tekst
- Linije za potpis: Zaprimio M.P. / Potpis klijenta

**Funkcionalnost**:
- Dugme Štampaj pokreće browser print dijalog
- Print stilovi: samo oblast reversa, bijela pozadina, crni tekst

---

## 4. Poslovna Pravila i Logika

### 4.1 Autentifikacija i Kontrola Pristupa

- Prijava korisnika kroz Supabase Auth sa email i lozinkom
- Nakon prijave, sistem učitava profil korisnika iz tabele profiles
- Uloga korisnika (serviser ili prodavac) određuje dostupnost funkcija
- Prodavac ne vidi tab Evidencija Dijelova
- Prodavac ne vidi finansijske podatke (parts_cost, customer_price, statistike zarade)
- Prodavac ne može mijenjati status naloga u Završeno
- Prodavac ne može brisati naloge ili dijelove

### 4.2 Generisanje ID Brojeva

**Order ID**:
- Format: RN-[sekvencijalni broj počevši od 101]
- Auto-inkrement za svaki novi nalog
- Jedinstveni identifikator za svaki servisni nalog

**Part ID**:
- Format: PART-[sekvencijalni broj počevši od 1001]
- Auto-inkrement za svaki novi dio
- Jedinstveni identifikator za svaku stavku u magacinu

### 4.3 Tok Statusa Naloga

```
Prijem → Dijagnostika/U radu/Čeka se dio → Završeno → Preuzeto
                                            ↓
                                        Otkazano
```

- Nalozi mogu preći iz bilo kojeg aktivnog statusa u Završeno ili Otkazano
- Samo nalozi sa statusom Završeno mogu biti označeni kao Preuzeto
- Nalozi sa statusom Preuzeto i Otkazano se arhiviraju

### 4.4 Finansijski Proračuni

- Ukupna Zarada: zbir svih customer_price gdje je status = Preuzeto
- Zarada Ovaj Mjesec: zbir customer_price gdje je status = Preuzeto i pickup_date je u junu 2026
- Vrijednost na Stanju: zbir (purchase_cost × quantity) za sve dijelove

### 4.5 Upozorenje o Niskim Zalihama

- Količina se prikazuje crvenom bojom kada je količina ≤ 2
- Samo vizuelni indikator, bez automatskih akcija

### 4.6 Generisanje Teksta Obavještenja

- SMS i Email tekstovi se automatski popunjavaju podacima naloga kada se otvori Modal za Obavještenje
- Tekstovi su editabilni prije slanja
- Linkovi otvaraju native SMS/Email aplikacije sa popunjenim sadržajem
- Cijena dijelova (parts_cost) nije uključena u poruke za klijente

---

## 5. Izuzeci i Granični Slučajevi

| Scenario | Postupanje |
|----------|------------|
| Submitovanje forme naloga sa nedostajućim obaveznim poljima | Prikazati grešku validacije, spriječiti submitovanje |
| Prodavac pokušava promijeniti status u Završeno | Dropdown je onemogućen, akcija nije moguća |
| Prodavac pokušava pristupiti tabu Evidencija Dijelova | Tab nije vidljiv u navigaciji |
| Promjena statusa naloga bez popunjavanja Modala za Završavanje Popravke | Spriječiti promjenu statusa, zadržati modal otvoren |
| Brisanje naloga iz Arhive | Trajno uklanjanje iz baze, bez mogućnosti oporavka (samo Serviser) |
| Brisanje dijela iz Magacina | Trajno uklanjanje iz baze, bez mogućnosti oporavka (samo Serviser) |
| Podešavanje količine dijela na negativan broj | Spriječiti podešavanje, minimalna količina je 0 |
| Štampanje reversa za nalog bez work_notes ili customer_price | Štampati samo dostupne informacije, izostaviti prazna polja |
| Email polje je prazno pri otvaranju Modala za Obavještenje | Onemogućiti dugme Email Link, prikazati samo SMS opciju |
| Više korisnika istovremeno edituje isti nalog | Posljednje čuvanje pobjeđuje, bez rješavanja konflikta |
| Prodavac pokušava vidjeti finansijske podatke u Modalu za Pregled | Polja parts_cost i customer_price nisu prikazana |

---

## 6. Kriterijumi Prihvatanja

1. Korisnik otvara stranicu za prijavu, unosi email i lozinku, i uspješno se prijavljuje
2. Sistem prepoznaje ulogu korisnika (Serviser ili Prodavac) i prikazuje odgovarajuće funkcije
3. Serviser vidi sve četiri statistike na Dashboard-u, Prodavac vidi samo dvije statistike
4. Korisnik popunjava formu Novi Servisni Nalog sa svim obaveznim poljima i submituje
5. Sistem generiše order_id (npr. RN-101), čuva nalog u bazu, i otvara Modal za Štampanje Reversa
6. Serviser mijenja status naloga u Završeno, popunjava Modal za Završavanje Popravke sa radnim bilješkama i cijenama
7. Sistem premješta nalog u Tabelu Završenih i otvara Modal za Obavještenje sa auto-generisanim tekstovima
8. Korisnik (Serviser ili Prodavac) klikne dugme Preuzeto, potvrđuje u Modalu za Potvrdu Preuzimanja
9. Sistem bilježi pickup_date, premješta nalog u Tabelu Arhiva sa statusom Preuzeto
10. Serviser prelazi na tab Evidencija Dijelova, dodaje novi dio sa svim detaljima, sistem generiše part_id (npr. PART-1001) i prikazuje dio u Tabeli Magacina sa upozorenjem o niskim zalihama ako je količina ≤ 2

---

## 7. Funkcionalnosti Koje se Ne Implementiraju u Ovoj Verziji

- Napredna kontrola pristupa sa više nivoa uloga (npr. menadžer, administrator)
- Podrška za više lokacija ili više servisa
- Automatsko slanje SMS/Email obavještenja (samo ručno kopiranje ili linkovi ka aplikacijama)
- Praćenje korišćenja dijelova (povezivanje dijelova sa specifičnim nalozima)
- Korisnički portal za provjeru statusa naloga
- Skeniranje barkoda/QR kodova za uređaje ili dijelove
- Napredni izvještaji i analitički dashboard-i
- Eksport podataka u CSV/Excel
- Backup i restore funkcionalnost
- Integracija sa sistemima za procesiranje plaćanja
- Zakazivanje termina za predaju uređaja
- Praćenje garancije
- Dodjeljivanje servisera i upravljanje opterećenjem
- Upload fotografija za dokumentaciju stanja uređaja
- Automatska upozorenja o niskim zalihama ili notifikacije za ponovno naručivanje
- Višejezična podrška
- Istorija izmjena naloga (audit log)
- Masovno ažuriranje statusa naloga
- Filtriranje i pretraga u tabelama
- Sortiranje kolona u tabelama
- Paginacija tabela
- Izvoz reversa u PDF format