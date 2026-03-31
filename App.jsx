import { useState, useEffect, useRef } from "react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const PROVIDERS = [
  {
    id: 1, name: "Komerční banka", product: "Business Úvěr Klasik",
    type: "provozni", rate: "6,9 %", rpsn: "7,4 %", maxAmount: "30 000 000",
    minAmount: "500 000", duration: "1–7 let", collateral: "Pohledávky / nemovitost",
    fee: "0,5 % z jistiny", earlyRepayment: true, osvc: true, verified: true,
    logo: "KB", color: "#C41E3A",
    finnNote: "Solidní volba pro s.r.o. s obratem nad 10M. Nízký poplatek za zpracování.",
    pros: ["Nízký vstupní poplatek", "Akceptuje pohledávky jako zajištění"],
    cons: ["Vyžaduje 2 roky daňových přiznání", "Delší schvalovací proces"],
  },
  {
    id: 2, name: "ČSOB", product: "Podnikatelský Kredit",
    type: "provozni", rate: "7,2 %", rpsn: "7,8 %", maxAmount: "25 000 000",
    minAmount: "300 000", duration: "1–5 let", collateral: "Nemovitost / záruka",
    fee: "0,8 % z jistiny", earlyRepayment: true, osvc: false, verified: true,
    logo: "ČSOB", color: "#005DAA",
    finnNote: "Vhodné pro s.r.o. a a.s. Výhodné při kombinaci s firemním účtem ČSOB.",
    pros: ["Provázání s firemním účtem", "Online správa úvěru"],
    cons: ["Není pro OSVČ", "Vyšší fee"],
  },
  {
    id: 3, name: "Raiffeisenbank", product: "SME Financování",
    type: "investicni", rate: "5,9 %", rpsn: "6,5 %", maxAmount: "50 000 000",
    minAmount: "1 000 000", duration: "2–10 let", collateral: "Nemovitost",
    fee: "1,0 % z jistiny", earlyRepayment: false, osvc: false, verified: true,
    logo: "RB", color: "#F5A623",
    finnNote: "Nejnižší sazba v segmentu investičních úvěrů. Bez možnosti předčasného splacení.",
    pros: ["Nejnižší úroková sazba", "Vysoká výše financování"],
    cons: ["Bez předčasného splacení", "Pouze nemovitost jako zajištění"],
  },
  {
    id: 4, name: "Moneta Money Bank", product: "Business Kredit",
    type: "provozni", rate: "8,5 %", rpsn: "9,1 %", maxAmount: "10 000 000",
    minAmount: "100 000", duration: "1–5 let", collateral: "Bez zajištění",
    fee: "0 %", earlyRepayment: true, osvc: true, verified: true,
    logo: "MM", color: "#E2001A",
    finnNote: "Jediný produkt bez zajištění a bez vstupního poplatku. Ideální pro OSVČ bez nemovitosti.",
    pros: ["Bez zajištění", "Nulový vstupní poplatek", "Dostupné pro OSVČ"],
    cons: ["Vyšší úroková sazba", "Nižší max. výše"],
  },
  {
    id: 5, name: "Creditas", product: "Podnikatelská Půjčka",
    type: "provozni", rate: "7,8 %", rpsn: "8,3 %", maxAmount: "15 000 000",
    minAmount: "200 000", duration: "1–7 let", collateral: "Pohledávky",
    fee: "0,3 % z jistiny", earlyRepayment: true, osvc: true, verified: true,
    logo: "CR", color: "#2D6A4F",
    finnNote: "Creditas akceptuje pohledávky jako primární zajištění. Rychlé schválení do 5 dní.",
    pros: ["Rychlé schválení", "Pohledávky jako zajištění", "Nízký poplatek"],
    cons: ["Menší síť poboček", "Vyšší sazba vs. velké banky"],
  },
  {
    id: 6, name: "UniCredit Bank", product: "SME Business Loan",
    type: "investicni", rate: "6,4 %", rpsn: "7,0 %", maxAmount: "40 000 000",
    minAmount: "500 000", duration: "2–8 let", collateral: "Nemovitost / stroje",
    fee: "0,75 % z jistiny", earlyRepayment: true, osvc: false, verified: true,
    logo: "UC", color: "#E4002B",
    finnNote: "Silný produkt pro investiční záměry. Přijímá stroje jako zajištění.",
    pros: ["Akceptuje stroje jako zajištění", "Prémiová klientská podpora"],
    cons: ["Není pro OSVČ", "Střední poplatek"],
  },
  {
    id: 7, name: "Factoring KB", product: "Tuzemský Faktoring",
    type: "faktoring", rate: "1,2 % / fakt.", rpsn: "~9–12 % p.a.", maxAmount: "100 000 000",
    minAmount: "500 000", duration: "Revolving", collateral: "Pohledávky",
    fee: "0,2 % za správu", earlyRepayment: false, osvc: false, verified: true,
    logo: "FKB", color: "#7B2D8B",
    finnNote: "Bezregresní faktoring — KB přebírá riziko nezaplacení. Okamžitá likvidita do 24h.",
    pros: ["Bezregresní — KB nese riziko", "Okamžitá likvidita do 24h"],
    cons: ["Vyšší celkový náklad", "Pouze pro firmy, ne OSVČ"],
  },
  {
    id: 8, name: "ČMZRB", product: "Záruka Expanze",
    type: "zaruka", rate: "0,5 % ročně", rpsn: "n/a — státní záruka", maxAmount: "45 000 000",
    minAmount: "1 000 000", duration: "Dle projektu", collateral: "Dle záruky",
    fee: "Poplatek za záruku 0,5 %", earlyRepayment: true, osvc: true, verified: true, state: true,
    logo: "ČMZ", color: "#1A56DB",
    finnNote: "Státní záruka ČMZRB pokrývá až 80 % jistiny — dramaticky zvyšuje dostupnost úvěru.",
    pros: ["Státní záruka snižuje požadavky bank", "Dostupné pro OSVČ i startupy"],
    cons: ["Delší administrativní proces", "Nutno kombinovat s bankovním úvěrem"],
  },
];

const WIZARD_TYPES = [
  { id: "provozni", label: "Provozní úvěr", desc: "Překlenutí cash flow, zásoby, pohledávky" },
  { id: "investicni", label: "Investiční úvěr", desc: "Stroje, vybavení, nemovitost" },
  { id: "faktoring", label: "Faktoring", desc: "Odprodej pohledávek, okamžitá likvidita" },
  { id: "leasing", label: "Leasing", desc: "Financování vozidel a technologií" },
  { id: "kontokorent", label: "Kontokorent", desc: "Flexibilní revolvingový rámec" },
  { id: "zaruka", label: "Dotace / záruky", desc: "Programy ČMZRB, CEB, EU fondy" },
];

const FINN_QUICK = [
  { id: "cashflow", text: "Přemostění cash flow" },
  { id: "stroj", text: "Financování stroje" },
  { id: "dosah", text: "Na co dosáhnu?" },
  { id: "faktoring", text: "Jak funguje faktoring?" },
  { id: "cmzrb", text: "Záruky ČMZRB" },
];

const FINN_RESPONSES = {
  cashflow: `Přemostění cash flow — dva hlavní nástroje:\n\n**Faktoring** (pohledávky 60–90 dní, spolehliví odběratelé) → likvidita do 24h, bez zajištění nemovitostí. Factoring KB nabízí bezregresní variantu — KB nese riziko nezaplacení.\n\n**Provozní úvěr** (sezónní výkyvy, zásoby) → Moneta bez zajištění je nejrychlejší cesta pro OSVČ.\n\nJaká je průměrná splatnost vašich faktur?`,
  stroj: `Pro investiční záměr doporučuji porovnat **investiční úvěr** vs. **operativní leasing**.\n\nDaňový rozdíl:\n— Úvěr: stroj odepisujete (výhoda při vyšší EBITDA)\n— Leasing: splátky jsou daňový náklad v plné výši (výhoda při nižší marži)\n\nUniCredit akceptuje stroj samotný jako zajištění — nemusíte dávat nemovitost. Jaká je orientační hodnota stroje?`,
  dosah: `Klíčové faktory dostupnosti:\n— Banky financují typicky 30–50 % ročního obratu\n— Min. EBITDA marže 8–12 % pro standardní schválení\n— Pod 2 roky podnikání = doporučuji ČMZRB záruku\n\nPokud nesplňujete podmínky bank, státní záruka ČMZRB pokryje 80 % jistiny a dramaticky zvýší vaši dostupnost.`,
  faktoring: `Faktoring = odprodej pohledávek za okamžitou hotovost (80–90 % hodnoty faktury).\n\n**Regresní**: riziko nezaplacení zůstává u vás — levnější, ~0,8–1,2 % z faktury\n**Bezregresní**: faktoringová firma nese riziko — dražší, ale pojistka\n\nCelkový náklad 9–12 % p.a. — vyšší než úvěr, ale **nepotřebujete žádné zajištění**.`,
  cmzrb: `ČMZRB poskytuje státní záruky za bankovní úvěry.\n\n**Program Expanze**: záruka až 80 % jistiny, max. 45M Kč\n**Podmínky**: OSVČ, s.r.o., a.s. — bez omezení právní formy\n**Poplatek**: 0,5 % ročně z výše záruky — velmi nízký náklad\n\nJak to funguje: požádáte banku → banka žádá ČMZRB → záruka je schválena → banka poskytne úvěr za lepších podmínek.`,
};

const TYPE_LABELS = {
  all: "Vše", provozni: "Provozní", investicni: "Investiční",
  faktoring: "Faktoring", leasing: "Leasing", zaruka: "Záruky",
};

// ─── CSS ─────────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #F7F5F2;
    --bg2: #EFECE8;
    --surface: #FFFFFF;
    --surface2: #FAFAF9;
    --border: #E4E0DA;
    --border2: #D5D0C8;
    --ink: #1A1814;
    --ink2: #4A4640;
    --ink3: #8C8680;
    --accent: #1A1814;
    --gold: #B45309;
    --gold-bg: #FEF3C7;
    --gold-border: #FCD34D;
    --mint: #065F46;
    --mint-bg: #ECFDF5;
    --mint-border: #6EE7B7;
    --coral: #9F1239;
    --coral-bg: #FFF1F2;
    --coral-border: #FDA4AF;
    --blue: #1E40AF;
    --blue-bg: #EFF6FF;
    --blue-border: #93C5FD;
    --purple: #4C1D95;
    --purple-bg: #F5F3FF;
    --purple-border: #C4B5FD;
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
    --shadow: 0 4px 12px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.04);
    --shadow-lg: 0 20px 40px rgba(0,0,0,0.1), 0 8px 16px rgba(0,0,0,0.06);
  }

  html { font-size: 16px; scroll-behavior: smooth; }
  body { background: var(--bg); color: var(--ink); font-family: 'Sora', sans-serif; -webkit-font-smoothing: antialiased; overflow-x: hidden; }

  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 3px; }

  @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes pulseDot { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:.5; transform:scale(.85); } }
  @keyframes typingDot { 0%,60%,100% { transform:translateY(0); opacity:.4; } 30% { transform:translateY(-4px); opacity:1; } }
  @keyframes shimmer { from { background-position: -400px 0; } to { background-position: 400px 0; } }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

  .fade-up { animation: fadeUp .35s ease both; }
  .fade-in { animation: fadeIn .25s ease; }
  .pulse { animation: pulseDot 2s ease-in-out infinite; }
  .spin { animation: spin 1.2s linear infinite; }

  /* Typography */
  .serif { font-family: 'Instrument Serif', Georgia, serif; }

  /* Buttons */
  .btn { font-family: 'Sora', sans-serif; cursor: pointer; border: none; outline: none; transition: all .18s; font-size: 13.5px; font-weight: 500; letter-spacing: -.01em; border-radius: 10px; }
  .btn-dark { background: var(--ink); color: #fff; padding: 11px 22px; }
  .btn-dark:hover { background: #2D2A26; transform: translateY(-1px); box-shadow: var(--shadow); }
  .btn-dark:active { transform: none; }
  .btn-outline { background: transparent; color: var(--ink); padding: 11px 22px; border: 1.5px solid var(--border2); }
  .btn-outline:hover { border-color: var(--ink); background: var(--bg2); }
  .btn-ghost { background: transparent; color: var(--ink2); padding: 9px 18px; border: 1.5px solid var(--border); }
  .btn-ghost:hover { background: var(--bg2); border-color: var(--border2); }
  .btn-gold { background: var(--gold-bg); color: var(--gold); padding: 11px 22px; border: 1.5px solid var(--gold-border); }
  .btn-gold:hover { background: #FEF9C3; }
  .btn-sm { padding: 8px 16px; font-size: 12.5px; border-radius: 8px; }

  /* Chips */
  .chip { font-family:'Sora',sans-serif; padding:6px 14px; border-radius:20px; font-size:12px; font-weight:500; cursor:pointer; border:none; transition:all .15s; }
  .chip-filter { background:transparent; color:var(--ink2); border:1.5px solid var(--border); }
  .chip-filter.active { background:var(--ink); color:#fff; border-color:var(--ink); }
  .chip-filter:hover:not(.active) { border-color:var(--border2); background:var(--bg2); color:var(--ink); }
  .chip-finn { background:var(--purple-bg); color:var(--purple); border:1.5px solid var(--purple-border); }
  .chip-finn:hover { background:#EDE9FE; }

  /* Range */
  input[type=range] { -webkit-appearance:none; appearance:none; width:100%; height:3px; background:linear-gradient(to right, var(--ink) 0%, var(--ink) var(--pct,50%), var(--border2) var(--pct,50%), var(--border2) 100%); border-radius:2px; outline:none; cursor:pointer; }
  input[type=range]::-webkit-slider-thumb { -webkit-appearance:none; width:16px; height:16px; border-radius:50%; background:var(--surface); border:2px solid var(--ink); box-shadow:var(--shadow-sm); cursor:pointer; transition:transform .1s; }
  input[type=range]::-webkit-slider-thumb:hover { transform:scale(1.2); }

  /* Chat input */
  .chat-input { background:var(--bg2); border:1.5px solid var(--border); border-radius:10px; color:var(--ink); font-family:'Sora',sans-serif; font-size:13px; padding:10px 14px; width:100%; outline:none; transition:border-color .2s; resize:none; }
  .chat-input:focus { border-color:var(--ink); background:var(--surface); }
  .chat-input::placeholder { color:var(--ink3); }

  /* Card */
  .card { background:var(--surface); border:1px solid var(--border); border-radius:16px; box-shadow:var(--shadow-sm); transition:all .2s; }
  .card:hover { box-shadow:var(--shadow); transform:translateY(-1px); }

  /* Badges */
  .badge { display:inline-flex; align-items:center; gap:4px; font-size:10.5px; font-weight:600; padding:2px 9px; border-radius:20px; letter-spacing:.04em; }
  .badge-mint { background:var(--mint-bg); color:var(--mint); border:1px solid var(--mint-border); }
  .badge-coral { background:var(--coral-bg); color:var(--coral); border:1px solid var(--coral-border); }
  .badge-blue { background:var(--blue-bg); color:var(--blue); border:1px solid var(--blue-border); }
  .badge-gold { background:var(--gold-bg); color:var(--gold); border:1px solid var(--gold-border); }
  .badge-ink { background:var(--bg2); color:var(--ink2); border:1px solid var(--border2); }
  .badge-purple { background:var(--purple-bg); color:var(--purple); border:1px solid var(--purple-border); }

  /* Divider */
  .divider { border:none; border-top:1px solid var(--border); }

  /* Modal */
  .modal-bg { position:fixed;inset:0;background:rgba(26,24,20,.5);backdrop-filter:blur(6px);z-index:200;display:flex;align-items:center;justify-content:center;padding:24px;animation:fadeIn .2s ease; }

  .no-scroll { -ms-overflow-style:none; scrollbar-width:none; }
  .no-scroll::-webkit-scrollbar { display:none; }
`;

// ─── COMPONENTS ───────────────────────────────────────────────────────────────

function Logo() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
        <rect width="30" height="30" rx="8" fill="#1A1814"/>
        <path d="M8 22L15 8L22 22" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M10 18H20" stroke="white" strokeWidth="2" strokeLinecap="round"/>
      </svg>
      <span style={{ fontFamily: "'Instrument Serif', serif", fontSize: 22, color: "var(--ink)", letterSpacing: "-.02em" }}>Kaptál</span>
    </div>
  );
}

function FinnAvatar({ size = 36 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", flexShrink: 0,
      background: "linear-gradient(135deg, #B45309 0%, #92400E 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <svg width={size * .52} height={size * .52} viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="3.5" fill="rgba(255,255,255,.9)"/>
        <line x1="10" y1="1" x2="10" y2="6.5" stroke="rgba(255,255,255,.6)" strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="10" y1="13.5" x2="10" y2="19" stroke="rgba(255,255,255,.6)" strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="1" y1="10" x2="6.5" y2="10" stroke="rgba(255,255,255,.6)" strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="13.5" y1="10" x2="19" y2="10" stroke="rgba(255,255,255,.6)" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    </div>
  );
}

function RangeSlider({ label, value, min, max, onChange, format }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
        <span style={{ fontSize: 12.5, color: "var(--ink2)", fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 15, fontWeight: 600, color: "var(--ink)", fontFamily: "'Instrument Serif',serif", letterSpacing: "-.02em" }}>{format(value)}</span>
      </div>
      <input type="range" min={min} max={max} value={value} onChange={e => onChange(Number(e.target.value))} style={{ "--pct": `${pct}%` }} />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        <span style={{ fontSize: 10.5, color: "var(--ink3)" }}>{format(min)}</span>
        <span style={{ fontSize: 10.5, color: "var(--ink3)" }}>{format(max)}</span>
      </div>
    </div>
  );
}

function ToggleGroup({ options, value, onChange }) {
  return (
    <div style={{ display: "flex", background: "var(--bg2)", borderRadius: 10, padding: 3, gap: 2 }}>
      {options.map(o => (
        <button key={o.id} onClick={() => onChange(o.id)} style={{
          flex: 1, padding: "7px 4px", borderRadius: 8, border: "none", cursor: "pointer", fontFamily: "'Sora',sans-serif",
          fontSize: 12, fontWeight: 500, transition: "all .15s",
          background: value === o.id ? "var(--surface)" : "transparent",
          color: value === o.id ? "var(--ink)" : "var(--ink3)",
          boxShadow: value === o.id ? "var(--shadow-sm)" : "none",
        }}>{o.label}</button>
      ))}
    </div>
  );
}

function LoanCard({ provider, highlighted, onDetail, onAskFinn }) {
  return (
    <div className="card" style={{
      padding: 24, borderRadius: 16, cursor: "default",
      outline: highlighted ? `2px solid ${provider.color}` : "none",
      outlineOffset: highlighted ? 2 : 0,
      boxShadow: highlighted ? `0 0 0 4px ${provider.color}18, var(--shadow)` : undefined,
      transition: "all .25s",
    }}>
      {/* Top */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: `${provider.color}12`, border: `1px solid ${provider.color}25`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 10, fontWeight: 700, color: provider.color, letterSpacing: "-.03em",
          }}>{provider.logo}</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)" }}>{provider.name}</div>
            <div style={{ fontSize: 11.5, color: "var(--ink3)", marginTop: 1 }}>{provider.product}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", justifyContent: "flex-end" }}>
          {provider.state && <span className="badge badge-blue">Státní</span>}
          {provider.verified && <span className="badge badge-mint">✓ Ověřeno</span>}
        </div>
      </div>

      <hr className="divider" style={{ marginBottom: 16 }} />

      {/* Rate */}
      <div style={{ display: "flex", gap: 20, marginBottom: 16, alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 10.5, color: "var(--ink3)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 2 }}>Sazba p.a.</div>
          <div style={{ fontSize: 26, fontFamily: "'Instrument Serif',serif", color: "var(--ink)", letterSpacing: "-.02em", lineHeight: 1 }}>{provider.rate}</div>
        </div>
        <div style={{ paddingBottom: 2 }}>
          <div style={{ fontSize: 10.5, color: "var(--ink3)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 2 }}>RPSN</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink2)" }}>{provider.rpsn}</div>
        </div>
      </div>

      {/* Params */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px", marginBottom: 16 }}>
        {[["Max. výše", `${provider.maxAmount} Kč`], ["Splatnost", provider.duration], ["Zajištění", provider.collateral], ["Poplatek", provider.fee]].map(([k, v]) => (
          <div key={k}>
            <div style={{ fontSize: 10.5, color: "var(--ink3)", marginBottom: 1 }}>{k}</div>
            <div style={{ fontSize: 12.5, color: "var(--ink2)", fontWeight: 500 }}>{v}</div>
          </div>
        ))}
      </div>

      {/* Tags */}
      <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 16 }}>
        {provider.earlyRepayment && <span className="badge badge-mint">Před. splacení</span>}
        {provider.osvc ? <span className="badge badge-ink">OSVČ</span> : <span className="badge badge-coral">Jen s.r.o./a.s.</span>}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 8 }}>
        <button className="btn btn-dark btn-sm" style={{ flex: 1 }} onClick={() => onDetail(provider)}>Mám zájem</button>
        <button className="btn btn-gold btn-sm" style={{ flex: 1 }} onClick={() => onAskFinn(provider)}>Zeptat se Finna</button>
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div style={{ display: "flex", gap: 4, padding: "10px 14px", background: "var(--bg2)", borderRadius: "10px 10px 10px 3px", width: "fit-content", border: "1px solid var(--border)" }}>
      {[1,2,3].map(i => (
        <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--gold)", animation: `typingDot 1.4s ease-in-out ${(i-1)*.2}s infinite` }}/>
      ))}
    </div>
  );
}

function parseFinn(text) {
  return text.split("\n").map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <div key={i} style={{ marginBottom: 2 }}>
        {parts.map((p, j) =>
          p.startsWith("**") && p.endsWith("**")
            ? <strong key={j} style={{ color: "var(--gold)", fontWeight: 600 }}>{p.slice(2,-2)}</strong>
            : <span key={j}>{p}</span>
        )}
      </div>
    );
  });
}

function ChatPanel({ onHighlight }) {
  const [messages, setMessages] = useState([
    { role: "finn", text: "Dobrý den! Jsem **Finn**, váš AI průvodce světem podnikatelského financování.\n\nRád porovnám náklady financování, upozorním na státní záruky nebo vysvětlím rozdíl mezi leasingem a úvěrem. Vyberte otázku nebo se zeptejte.", id: 0 }
  ]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);

  const send = async (text) => {
    if (!text.trim()) return;
    setMessages(p => [...p, { role: "user", text, id: Date.now() }]);
    setInput("");
    setTyping(true);
    const key = Object.keys(FINN_RESPONSES).find(k => FINN_QUICK.find(q => q.id === k && q.text === text));
    await new Promise(r => setTimeout(r, 900 + Math.random() * 700));
    if (key) {
      setMessages(p => [...p, { role: "finn", text: FINN_RESPONSES[key], id: Date.now() }]);
    } else {
      try {
        const resp = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514", max_tokens: 350,
            system: "Jsi Finn — AI finanční průvodce pro české podnikatele (OSVČ, s.r.o., střední firmy). Mluvíš česky. Odpovídáš stručně a konkrétně (max 4–5 vět). Tučně (**text**) zvýrazňuješ klíčové pojmy. Zmiňuješ ČMZRB záruky, daňové dopady, celkové náklady financování. Žádné markdown headers.",
            messages: [
              ...messages.slice(-6).map(m => ({ role: m.role === "finn" ? "assistant" : "user", content: m.text })),
              { role: "user", content: text }
            ],
          })
        });
        const data = await resp.json();
        setMessages(p => [...p, { role: "finn", text: data.content?.[0]?.text || "Omlouvám se, zkuste to znovu.", id: Date.now() }]);
      } catch {
        setMessages(p => [...p, { role: "finn", text: "Momentálně nemohu odpovědět. Zkuste to prosím znovu.", id: Date.now() }]);
      }
    }
    setTyping(false);
  };

  return (
    <div style={{
      width: 360, flexShrink: 0, display: "flex", flexDirection: "column",
      background: "var(--surface)", borderLeft: "1px solid var(--border)",
      height: "calc(100vh - 60px)", position: "sticky", top: 60,
    }}>
      {/* Header */}
      <div style={{ padding: "16px 18px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 2 }}>
          <div style={{ position: "relative" }}>
            <FinnAvatar size={34} />
            <div className="pulse" style={{ position:"absolute", bottom:0, right:0, width:8, height:8, borderRadius:"50%", background:"#34D399", border:"2px solid var(--surface)" }}/>
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>Finn</div>
            <div style={{ fontSize: 10.5, color: "var(--ink3)" }}>Financial Intelligence Navigator</div>
          </div>
          <span className="badge badge-mint" style={{ marginLeft: "auto" }}>Online</span>
        </div>
      </div>

      {/* Quick questions */}
      <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--border)", display: "flex", flexWrap: "wrap", gap: 5 }}>
        {FINN_QUICK.map(q => (
          <button key={q.id} className="chip chip-finn" onClick={() => send(q.text)}>{q.text}</button>
        ))}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "14px", display: "flex", flexDirection: "column", gap: 10 }} className="no-scroll">
        {messages.map((m) => (
          <div key={m.id} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", animation: "fadeUp .3s ease" }}>
            {m.role === "finn" && <div style={{ marginRight: 8, marginTop: 2, flexShrink: 0 }}><FinnAvatar size={24} /></div>}
            <div style={{
              maxWidth: "84%", padding: "9px 13px", lineHeight: 1.6, fontSize: 12.5,
              borderRadius: m.role === "user" ? "10px 10px 3px 10px" : "10px 10px 10px 3px",
              background: m.role === "user" ? "var(--ink)" : "var(--bg2)",
              color: m.role === "user" ? "#fff" : "var(--ink)",
              borderLeft: m.role === "finn" ? "3px solid var(--gold)" : "none",
              border: m.role === "user" ? "none" : "1px solid var(--border)",
            }}>
              {parseFinn(m.text)}
            </div>
          </div>
        ))}
        {typing && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, animation: "fadeIn .2s ease" }}>
            <FinnAvatar size={24} /><TypingIndicator />
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      {/* Input */}
      <div style={{ padding: "10px 14px", borderTop: "1px solid var(--border)" }}>
        <div style={{ display: "flex", gap: 7 }}>
          <textarea className="chat-input" placeholder="Zeptejte se Finna..." value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
            rows={1} style={{ resize: "none" }}
          />
          <button className="btn btn-dark btn-sm" style={{ borderRadius: 10, padding: "0 14px", flexShrink: 0 }} onClick={() => send(input)}>→</button>
        </div>
        <div style={{ fontSize: 10, color: "var(--ink3)", marginTop: 7, textAlign: "center", lineHeight: 1.4 }}>
          Orientační nástroj. Není poradenstvím dle zákona č. 256/2004 Sb.
        </div>
      </div>
    </div>
  );
}

function DetailModal({ provider, onClose, onAskFinn }) {
  const principal = 5000000;
  const r = parseFloat(provider.rate) / 100 / 12 || 0.006;
  const n = 60;
  const pmt = (principal * r * Math.pow(1+r,n)) / (Math.pow(1+r,n)-1);
  let bal = principal;
  const chartPts = Array.from({length: n}, (_, i) => {
    const interest = bal * r;
    bal = Math.max(0, bal - (pmt - interest));
    return Math.round(bal / 1000);
  });
  const maxBal = principal / 1000;
  const W = 560, H = 100;
  const pts = chartPts.map((v, i) => `${(i/(n-1))*W},${H-(v/maxBal)*H}`).join(" ");

  return (
    <div className="modal-bg" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "var(--surface)", borderRadius: 20, padding: 36,
        maxWidth: 660, width: "100%", maxHeight: "92vh", overflowY: "auto",
        border: "1px solid var(--border)", boxShadow: "0 40px 80px rgba(0,0,0,.18)",
        animation: "fadeUp .25s ease",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: `${provider.color}12`, border: `1px solid ${provider.color}25`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: provider.color }}>{provider.logo}</div>
            <div>
              <div style={{ fontSize: 18, fontFamily: "'Instrument Serif',serif", color: "var(--ink)" }}>{provider.name}</div>
              <div style={{ fontSize: 12, color: "var(--ink3)" }}>{provider.product}</div>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} style={{ fontSize: 16 }}>✕</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 24 }}>
          {[
            ["Sazba", provider.rate, "#1A1814"],
            ["RPSN", provider.rpsn, "var(--ink2)"],
            ["Max. výše", `${provider.maxAmount} Kč`, "var(--ink2)"],
            ["Min. výše", `${provider.minAmount} Kč`, "var(--ink2)"],
            ["Splatnost", provider.duration, "var(--ink2)"],
            ["Zajištění", provider.collateral, "var(--ink2)"],
            ["Poplatek", provider.fee, provider.fee === "0 %" ? "var(--mint)" : "var(--gold)"],
            ["Před. splacení", provider.earlyRepayment ? "Ano" : "Ne", provider.earlyRepayment ? "var(--mint)" : "var(--coral)"],
            ["Dostupné OSVČ", provider.osvc ? "Ano" : "Ne", provider.osvc ? "var(--mint)" : "var(--coral)"],
          ].map(([k, v, c]) => (
            <div key={k} style={{ background: "var(--bg)", borderRadius: 10, padding: "12px 14px", border: "1px solid var(--border)" }}>
              <div style={{ fontSize: 10.5, color: "var(--ink3)", marginBottom: 4 }}>{k}</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: c, fontFamily: k === "Sazba" ? "'Instrument Serif',serif" : "inherit", fontSize: k === "Sazba" ? 18 : 14 }}>{v}</div>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, color: "var(--ink3)", marginBottom: 10 }}>Průběh splácení — ilustrační (5 M Kč, 60 měs.)</div>
          <div style={{ background: "var(--bg)", borderRadius: 12, padding: 16, border: "1px solid var(--border)" }}>
            <svg viewBox={`0 0 ${W} ${H+8}`} style={{ width: "100%", height: 90 }} preserveAspectRatio="none">
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#065F46" stopOpacity=".2"/>
                  <stop offset="100%" stopColor="#065F46" stopOpacity=".02"/>
                </linearGradient>
              </defs>
              <polygon points={`0,${H} ${pts} ${W},${H}`} fill="url(#grad)"/>
              <polyline points={pts} fill="none" stroke="#1A1814" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, color: "var(--ink3)", marginTop: 4 }}>
              <span>Měsíc 1</span><span>Měsíc 60</span>
            </div>
          </div>
        </div>

        {/* Finn note */}
        <div style={{ background: "var(--gold-bg)", border: "1px solid var(--gold-border)", borderLeft: "3px solid var(--gold)", borderRadius: 12, padding: 18, marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <FinnAvatar size={26} />
            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--gold)", textTransform: "uppercase", letterSpacing: ".06em" }}>Finnova analýza</span>
          </div>
          <div style={{ fontSize: 13, color: "#78350F", lineHeight: 1.6, marginBottom: 12 }}>{provider.finnNote}</div>
          <div style={{ display: "flex", gap: 20 }}>
            <div>
              <div style={{ fontSize: 10.5, color: "var(--mint)", fontWeight: 700, marginBottom: 4, textTransform: "uppercase", letterSpacing: ".04em" }}>Výhody</div>
              {provider.pros.map(p => <div key={p} style={{ fontSize: 12, color: "var(--ink2)", marginBottom: 2 }}>· {p}</div>)}
            </div>
            <div>
              <div style={{ fontSize: 10.5, color: "var(--coral)", fontWeight: 700, marginBottom: 4, textTransform: "uppercase", letterSpacing: ".04em" }}>Nevýhody</div>
              {provider.cons.map(c => <div key={c} style={{ fontSize: 12, color: "var(--ink2)", marginBottom: 2 }}>· {c}</div>)}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-dark" style={{ flex: 2, padding: 14, fontSize: 14 }}>Přejít na web instituce →</button>
          <button className="btn btn-gold" style={{ flex: 1, padding: 14 }} onClick={() => { onAskFinn(provider); onClose(); }}>Zeptat se Finna</button>
        </div>
      </div>
    </div>
  );
}

function Wizard({ onComplete }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ type: null, obrat: 20, amount: 5000, form: "sro", years: 5, ebitda: 12, hasDebt: false, purpose: "provoz" });
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const rating = () => {
    let s = 0;
    if (data.obrat >= 20) s++; if (data.ebitda >= 12) s++; if (data.years >= 3) s++; if (!data.hasDebt) s++;
    if (s >= 3) return { label: "Solidní profil — vysoká pravděpodobnost schválení", color: "var(--mint)", bg: "var(--mint-bg)", border: "var(--mint-border)" };
    if (s >= 2) return { label: "Standardní profil — doporučujeme doložit výkazy", color: "#92400E", bg: "var(--gold-bg)", border: "var(--gold-border)" };
    return { label: "Rizikovější profil — zvažte záruky ČMZRB", color: "var(--coral)", bg: "var(--coral-bg)", border: "var(--coral-border)" };
  };

  const handleNext = async () => {
    if (step === 2) {
      setLoading(true);
      for (let i = 0; i <= 100; i += 3) { await new Promise(r => setTimeout(r, 28)); setProgress(i); }
      onComplete(data);
    } else setStep(s => s + 1);
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "var(--bg)", gap: 28 }}>
        <div style={{ animation: "spin 1.2s linear infinite" }}><FinnAvatar size={64} /></div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 20, fontFamily: "'Instrument Serif',serif", color: "var(--ink)", marginBottom: 6 }}>Finn analyzuje vaši situaci…</div>
          <div style={{ fontSize: 13, color: "var(--ink3)", marginBottom: 24 }}>Prohledávám {PROVIDERS.length} nabídek od předních institucí</div>
          <div style={{ width: 280, height: 3, background: "var(--border2)", borderRadius: 2, overflow: "hidden", margin: "0 auto" }}>
            <div style={{ height: "100%", background: "var(--ink)", width: `${progress}%`, transition: "width .04s linear", borderRadius: 2 }}/>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ background: "var(--surface)", borderRadius: 20, padding: "40px 44px", maxWidth: 600, width: "100%", border: "1px solid var(--border)", boxShadow: "var(--shadow-lg)" }}>
        {/* Progress */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            {["Typ financování", "Firma", "Finanční profil"].map((label, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <div style={{
                  width: 22, height: 22, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, fontWeight: 700, transition: "all .3s",
                  background: i < step ? "var(--ink)" : i === step ? "var(--ink)" : "var(--border2)",
                  color: i <= step ? "#fff" : "var(--ink3)",
                }}>{i < step ? "✓" : i+1}</div>
                <span style={{ fontSize: 12, color: i === step ? "var(--ink)" : "var(--ink3)", fontWeight: i === step ? 600 : 400 }}>{label}</span>
              </div>
            ))}
          </div>
          <div style={{ height: 2, background: "var(--border2)", borderRadius: 1 }}>
            <div style={{ height: "100%", background: "var(--ink)", width: `${((step+1)/3)*100}%`, transition: "width .5s ease", borderRadius: 1 }}/>
          </div>
        </div>

        {step === 0 && (
          <div style={{ animation: "fadeUp .3s ease" }}>
            <h2 style={{ fontFamily: "'Instrument Serif',serif", fontSize: 26, marginBottom: 6, color: "var(--ink)" }}>Jaký typ financování hledáte?</h2>
            <p style={{ fontSize: 13, color: "var(--ink3)", marginBottom: 24 }}>Vyberte kategorii odpovídající vašemu záměru.</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {WIZARD_TYPES.map(t => (
                <div key={t.id} onClick={() => setData(d => ({...d, type: t.id}))} style={{
                  padding: "16px 18px", borderRadius: 12, cursor: "pointer", transition: "all .15s",
                  border: `1.5px solid ${data.type === t.id ? "var(--ink)" : "var(--border)"}`,
                  background: data.type === t.id ? "var(--bg2)" : "var(--surface2)",
                  boxShadow: data.type === t.id ? "inset 0 0 0 1px var(--ink)" : "none",
                }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", marginBottom: 3 }}>{t.label}</div>
                  <div style={{ fontSize: 11.5, color: "var(--ink3)", lineHeight: 1.4 }}>{t.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div style={{ animation: "fadeUp .3s ease" }}>
            <h2 style={{ fontFamily: "'Instrument Serif',serif", fontSize: 26, marginBottom: 6, color: "var(--ink)" }}>Základní údaje o firmě</h2>
            <p style={{ fontSize: 13, color: "var(--ink3)", marginBottom: 24 }}>Finn použije tato data pro personalizaci výsledků.</p>
            <RangeSlider label="Roční obrat" value={data.obrat} min={1} max={500} onChange={v => setData(d=>({...d,obrat:v}))} format={v=>`${v} M Kč`} />
            <RangeSlider label="Výše financování" value={data.amount} min={100} max={50000} onChange={v => setData(d=>({...d,amount:v}))} format={v=>v>=1000?`${(v/1000).toFixed(1)} M Kč`:`${v} k Kč`} />
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12.5, color: "var(--ink2)", marginBottom: 8, fontWeight: 500 }}>Právní forma</div>
              <ToggleGroup options={[{id:"osvc",label:"OSVČ"},{id:"sro",label:"s.r.o."},{id:"as",label:"a.s."},{id:"jine",label:"Jiné"}]} value={data.form} onChange={v=>setData(d=>({...d,form:v}))} />
            </div>
            <RangeSlider label="Délka podnikání" value={data.years} min={0} max={30} onChange={v => setData(d=>({...d,years:v}))} format={v=>`${v} let`} />
          </div>
        )}

        {step === 2 && (
          <div style={{ animation: "fadeUp .3s ease" }}>
            <h2 style={{ fontFamily: "'Instrument Serif',serif", fontSize: 26, marginBottom: 6, color: "var(--ink)" }}>Finanční profil</h2>
            <p style={{ fontSize: 13, color: "var(--ink3)", marginBottom: 24 }}>Pro přesnější hodnocení dostupnosti financování.</p>
            <RangeSlider label="EBITDA marže" value={data.ebitda} min={0} max={50} onChange={v => setData(d=>({...d,ebitda:v}))} format={v=>`${v} %`} />
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12.5, color: "var(--ink2)", marginBottom: 8, fontWeight: 500 }}>Stávající bankovní závazky</div>
              <ToggleGroup options={[{id:"ne",label:"Ne"},{id:"ano",label:"Ano"}]} value={data.hasDebt ? "ano" : "ne"} onChange={v=>setData(d=>({...d,hasDebt:v==="ano"}))} />
            </div>
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 12.5, color: "var(--ink2)", marginBottom: 8, fontWeight: 500 }}>Účel financování</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {[{id:"provoz",l:"Provoz"},{id:"rozvoj",l:"Rozvoj"},{id:"akvizice",l:"Akvizice"},{id:"restrukturalizace",l:"Restrukturalizace"}].map(p => (
                  <button key={p.id} className={`chip chip-filter ${data.purpose===p.id?"active":""}`} onClick={()=>setData(d=>({...d,purpose:p.id}))}>{p.l}</button>
                ))}
              </div>
            </div>
            {/* Rating */}
            <div style={{ background: rating().bg, border: `1px solid ${rating().border}`, borderLeft: `3px solid ${rating().color}`, borderRadius: 10, padding: "12px 16px" }}>
              <div style={{ fontSize: 10.5, color: "var(--ink3)", marginBottom: 3, textTransform: "uppercase", letterSpacing: ".06em" }}>Automatický rating firmy</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: rating().color }}>{rating().label}</div>
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 32 }}>
          {step > 0 ? <button className="btn btn-ghost" onClick={()=>setStep(s=>s-1)}>← Zpět</button> : <div/>}
          <button className="btn btn-dark" onClick={handleNext} disabled={step===0&&!data.type} style={{ opacity: step===0&&!data.type ? .35 : 1 }}>
            {step === 2 ? "Zobrazit výsledky →" : "Pokračovat →"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [phase, setPhase] = useState("landing");
  const [firmData, setFirmData] = useState(null);
  const [typeFilter, setTypeFilter] = useState("all");
  const [highlightedCard, setHighlightedCard] = useState(null);
  const [detailModal, setDetailModal] = useState(null);
  const [amount, setAmount] = useState(5000);
  const [typeToggle, setTypeToggle] = useState("provozni");

  const filtered = PROVIDERS.filter(p => typeFilter === "all" || p.type === typeFilter);

  const askFinn = (provider) => {
    setHighlightedCard(provider.id);
    setTimeout(() => setHighlightedCard(null), 5000);
  };

  if (phase === "wizard") return <><style>{css}</style><Wizard onComplete={d => { setFirmData(d); setPhase("results"); }} /></>;

  if (phase === "results") return (
    <>
      <style>{css}</style>
      {detailModal && <DetailModal provider={detailModal} onClose={() => setDetailModal(null)} onAskFinn={askFinn} />}
      {/* Navbar */}
      <nav style={{ height: 60, background: "var(--surface)", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", position: "sticky", top: 0, zIndex: 50 }}>
        <Logo />
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ position: "relative" }}>
            <FinnAvatar size={28} />
            <div className="pulse" style={{ position:"absolute", bottom:0, right:0, width:7, height:7, borderRadius:"50%", background:"#34D399", border:"2px solid var(--surface)" }}/>
          </div>
          <span style={{ fontSize: 12.5, color: "var(--mint)", fontWeight: 600 }}>Finn online</span>
          <div style={{ width: 1, height: 20, background: "var(--border)", margin: "0 4px" }}/>
          <button className="btn btn-ghost btn-sm" onClick={() => setPhase("landing")}>← Zpět</button>
        </div>
      </nav>

      <div style={{ display: "flex" }}>
        {/* Content */}
        <div style={{ flex: 1, minWidth: 0, padding: "28px 28px 80px" }}>
          {/* Finn banner */}
          <div style={{ background: "var(--gold-bg)", border: "1px solid var(--gold-border)", borderLeft: "3px solid var(--gold)", borderRadius: 14, padding: "14px 18px", display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 24 }}>
            <FinnAvatar size={36} />
            <div>
              <div style={{ fontSize: 10.5, color: "var(--gold)", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 4 }}>Finnovo doporučení</div>
              <div style={{ fontSize: 13, color: "#78350F", lineHeight: 1.6 }}>
                Na základě vašeho profilu doporučuji porovnat <strong>Moneta Business Kredit</strong> (bez zajištění, pro OSVČ) a <strong>Creditas</strong> (schválení do 5 dní). Pokud nesplňujete podmínky bank, <strong>ČMZRB záruka</strong> pokryje až 80 % jistiny.
              </div>
            </div>
          </div>

          {/* Filters */}
          <div style={{ display: "flex", gap: 6, marginBottom: 20, flexWrap: "wrap" }}>
            {Object.entries(TYPE_LABELS).map(([k, v]) => (
              <button key={k} className={`chip chip-filter ${typeFilter===k?"active":""}`} onClick={() => setTypeFilter(k)}>{v}</button>
            ))}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 12.5, color: "var(--ink2)" }}>Nalezeno <strong style={{ color: "var(--ink)" }}>{filtered.length} nabídek</strong></div>
            <div style={{ fontSize: 11.5, color: "var(--ink3)" }}>Seřazeno: Finn doporučení</div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
            {filtered.map((p, i) => (
              <div key={p.id} style={{ animation: `fadeUp .35s ease ${i*.05}s both` }}>
                <LoanCard provider={p} highlighted={highlightedCard === p.id} onDetail={setDetailModal} onAskFinn={askFinn} />
              </div>
            ))}
          </div>

          {/* Trust */}
          <div style={{ marginTop: 48, padding: "24px 0", borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
            <span style={{ fontSize: 11.5, color: "var(--ink3)" }}>Srovnáváme nabídky od:</span>
            {PROVIDERS.map(p => (
              <div key={p.id} style={{ width: 44, height: 26, background: `${p.color}10`, border: `1px solid ${p.color}20`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, color: p.color }}>{p.logo}</div>
            ))}
          </div>
        </div>

        <ChatPanel onHighlight={setHighlightedCard} />
      </div>
    </>
  );

  // ─── LANDING ──────────────────────────────────────────────────────────────
  return (
    <>
      <style>{css}</style>

      {/* Nav */}
      <nav style={{ padding: "18px 48px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "var(--surface)", borderBottom: "1px solid var(--border)", position: "sticky", top: 0, zIndex: 50 }}>
        <Logo />
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button className="btn btn-ghost btn-sm">Jak to funguje</button>
          <button className="btn btn-ghost btn-sm">Pro banky</button>
          <div style={{ width: 1, height: 20, background: "var(--border)", margin: "0 4px" }}/>
          <button className="btn btn-dark btn-sm" onClick={() => setPhase("wizard")}>Začít zdarma</button>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ background: "var(--bg)", borderBottom: "1px solid var(--border)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "80px 48px 72px", display: "grid", gridTemplateColumns: "1fr 480px", gap: 60, alignItems: "center" }}>
          {/* Left */}
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "var(--gold-bg)", border: "1px solid var(--gold-border)", borderRadius: 20, padding: "5px 14px", marginBottom: 28 }}>
              <FinnAvatar size={18} />
              <span style={{ fontSize: 12, color: "var(--gold)", fontWeight: 600 }}>Finn — AI průvodce financováním</span>
            </div>

            <h1 className="serif" style={{ fontSize: "clamp(38px, 5vw, 58px)", lineHeight: 1.08, color: "var(--ink)", letterSpacing: "-.025em", marginBottom: 20 }}>
              Správné financování<br />
              pro vaši <em style={{ fontStyle: "italic" }}>firmu.</em>
            </h1>

            <p style={{ fontSize: 17, color: "var(--ink2)", lineHeight: 1.65, marginBottom: 36, maxWidth: 520 }}>
              Srovnejte provozní úvěry, leasing a faktoring od předních bank. Finn analyzuje váš profil a doporučí variantu nejlépe sedící vašemu cash flow.
            </p>

            <div style={{ display: "flex", gap: 10, marginBottom: 40 }}>
              <button className="btn btn-dark" style={{ padding: "13px 28px", fontSize: 14 }} onClick={() => setPhase("wizard")}>Porovnat nabídky →</button>
              <button className="btn btn-gold" style={{ padding: "13px 22px", fontSize: 14 }} onClick={() => setPhase("wizard")}>Poradit se s Finnem</button>
            </div>

            {/* Trust */}
            <div style={{ display: "flex", gap: 28, alignItems: "center", flexWrap: "wrap" }}>
              {[["8+", "institucí"], ["50+", "produktů"], ["ČMZRB", "záruky"], ["CEB", "EU fondy"]].map(([v, l]) => (
                <div key={l}>
                  <div style={{ fontSize: 17, fontFamily: "'Instrument Serif',serif", fontWeight: 400, color: "var(--ink)", letterSpacing: "-.01em" }}>{v}</div>
                  <div style={{ fontSize: 11, color: "var(--ink3)" }}>{l}</div>
                </div>
              ))}
              <div style={{ width: 1, height: 28, background: "var(--border)" }}/>
              <div style={{ display: "flex", gap: 6 }}>
                {PROVIDERS.map(p => (
                  <div key={p.id} style={{ width: 34, height: 22, background: `${p.color}10`, border: `1px solid ${p.color}20`, borderRadius: 5, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, fontWeight: 700, color: p.color }}>{p.logo}</div>
                ))}
              </div>
            </div>
          </div>

          {/* Widget */}
          <div style={{ background: "var(--surface)", borderRadius: 20, padding: 32, border: "1px solid var(--border)", boxShadow: "var(--shadow-lg)" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--ink)", marginBottom: 20 }}>Rychlý odhad</div>
            <RangeSlider label="Výše financování" value={amount} min={100} max={50000} onChange={setAmount} format={v => v >= 1000 ? `${(v/1000).toFixed(1)} M Kč` : `${v} k Kč`} />
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 12.5, color: "var(--ink2)", marginBottom: 8, fontWeight: 500 }}>Typ financování</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {["provozni","investicni","faktoring","leasing"].map(t => (
                  <button key={t} className={`chip chip-filter ${typeToggle===t?"active":""}`} onClick={()=>setTypeToggle(t)}>{TYPE_LABELS[t]}</button>
                ))}
              </div>
            </div>
            <hr className="divider" style={{ marginBottom: 20 }} />
            {/* Preview */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: "var(--ink3)", marginBottom: 10, textTransform: "uppercase", letterSpacing: ".06em" }}>Nejlepší dostupné sazby</div>
              {PROVIDERS.filter(p => p.type === typeToggle).slice(0, 3).map(p => (
                <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 26, height: 26, borderRadius: 6, background: `${p.color}12`, border: `1px solid ${p.color}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, fontWeight: 700, color: p.color }}>{p.logo}</div>
                    <span style={{ fontSize: 12.5, fontWeight: 500, color: "var(--ink)" }}>{p.name}</span>
                  </div>
                  <span style={{ fontSize: 16, fontFamily: "'Instrument Serif',serif", color: "var(--ink)" }}>{p.rate}</span>
                </div>
              ))}
              {PROVIDERS.filter(p => p.type === typeToggle).length === 0 && (
                <div style={{ fontSize: 12.5, color: "var(--ink3)", padding: "8px 0" }}>Pro tento typ vyhledejte v plných výsledcích.</div>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button className="btn btn-dark" style={{ width: "100%", padding: 13, fontSize: 14 }} onClick={() => setPhase("wizard")}>Zobrazit všechny nabídky →</button>
              <button className="btn btn-gold" style={{ width: "100%", padding: 12, fontSize: 13 }} onClick={() => setPhase("wizard")}>Nechat Finna doporučit</button>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={{ background: "var(--surface)", borderBottom: "1px solid var(--border)", padding: "56px 48px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ fontSize: 11, color: "var(--ink3)", textTransform: "uppercase", letterSpacing: ".1em", fontWeight: 600, textAlign: "center", marginBottom: 40 }}>Jak Kaptál funguje</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 40 }}>
            {[
              ["01", "AI analýza profilu", "Finn prochází váš finanční profil a porovnává celkové náklady financování — ne jen úrokovou sazbu."],
              ["02", "Srovnání nabídek", "Reálné podmínky od 8+ institucí. Včetně státních záruk ČMZRB a programů CEB pro náročnější profily."],
              ["03", "Živý poradce", "Finn vám poradí s daňovými dopady, vysvětlí faktoring vs. úvěr nebo upozorní na rizika konkrétní nabídky."],
            ].map(([n, t, d]) => (
              <div key={n} style={{ paddingTop: 20, borderTop: "2px solid var(--ink)" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "var(--ink3)", letterSpacing: ".08em", marginBottom: 10 }}>{n}</div>
                <div style={{ fontSize: 16, fontFamily: "'Instrument Serif',serif", color: "var(--ink)", marginBottom: 10 }}>{t}</div>
                <div style={{ fontSize: 13, color: "var(--ink2)", lineHeight: 1.6 }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA strip */}
      <div style={{ background: "var(--ink)", padding: "56px 48px", textAlign: "center" }}>
        <div style={{ fontFamily: "'Instrument Serif',serif", fontSize: "clamp(26px,4vw,40px)", color: "#F7F5F2", marginBottom: 12, letterSpacing: "-.02em" }}>
          Financování, které sedí vaší firmě.
        </div>
        <div style={{ fontSize: 15, color: "#8C8680", marginBottom: 28 }}>Zdarma. Bez závazků. Výsledky do 2 minut.</div>
        <button className="btn" style={{ background: "#F7F5F2", color: "var(--ink)", padding: "14px 32px", fontSize: 14, fontWeight: 600, borderRadius: 12 }} onClick={() => setPhase("wizard")}>
          Spustit srovnání →
        </button>
      </div>

      {/* Footer */}
      <div style={{ background: "var(--bg)", borderTop: "1px solid var(--border)", padding: "28px 48px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <Logo />
        <div style={{ fontSize: 11.5, color: "var(--ink3)", textAlign: "center" }}>
          Orientační srovnávač. Není investičním poradenstvím dle zákona č. 256/2004 Sb. · © 2025 Kaptál
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {["Podmínky", "Soukromí", "Kontakt"].map(l => (
            <span key={l} style={{ fontSize: 11.5, color: "var(--ink3)", cursor: "pointer" }}>{l}</span>
          ))}
        </div>
      </div>
    </>
  );
}
