/* Mon budget : données et calculs (aucun affichage ici).
   Tous les montants sont en centimes entiers. Aucune donnée ne quitte l'appareil. */
'use strict';
const Core = (() => {
  const VERSION = 1;
  const TYPES = ['dep', 'rec', 'epa'];
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const JOURS_C = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  const NB = '\u00a0';

  // ---------- Dates ----------
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const toDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && ymd(toDate(s)) === s;
  const isMonth = (s) => typeof s === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);
  const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return ymd(d); };
  const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000);
  const monthOf = (s) => s.slice(0, 7);
  const addMonths = (ym, n) => {
    const [y, m] = ym.split('-').map(Number);
    const t = y * 12 + (m - 1) + n;
    return Math.floor(t / 12) + '-' + pad((t % 12) + 1);
  };
  const lastDay = (ym) => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0, 12).getDate(); };
  const monthName = (ym) => MOIS[Number(ym.slice(5, 7)) - 1];
  const monthShort = (ym) => MOIS_C[Number(ym.slice(5, 7)) - 1];
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const monthTitle = (ym) => cap(monthName(ym)) + ' ' + ym.slice(0, 4);
  const dayShort = (s) => { const d = toDate(s); return JOURS_C[d.getDay()] + NB + d.getDate(); };
  const dayMedium = (s) => dayShort(s) + NB + MOIS_C[toDate(s).getMonth()];
  const dayLong = (s) => { const d = toDate(s); return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear(); };
  const rangeText = (a, b) => {
    const x = toDate(a), y = toDate(b);
    if (a === b) return 'Le ' + x.getDate() + ' ' + MOIS[x.getMonth()];
    const left = x.getMonth() === y.getMonth() && x.getFullYear() === y.getFullYear() ? String(x.getDate()) : x.getDate() + ' ' + MOIS[x.getMonth()];
    return 'Du ' + left + ' au ' + y.getDate() + ' ' + MOIS[y.getMonth()];
  };

  // ---------- Montants ----------
  const group = (s) => s.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
  const eur0 = (c) => { const n = Math.round(Math.abs(c) / 100); return (c < 0 && n > 0 ? '−' : '') + group(String(n)) + NB + '€'; };
  const eur2 = (c) => {
    const a = Math.abs(Math.round(c));
    return (c < 0 ? '−' : '') + group(String(Math.floor(a / 100))) + ',' + pad(a % 100) + NB + '€';
  };
  /** « 1 842,30 € », « -12.5 », « 1.234,56 », « (20,00) » → centimes ; null si illisible. */
  const parseAmount = (txt) => {
    if (typeof txt === 'number') return Number.isFinite(txt) ? Math.round(txt * 100) : null;
    let s = String(txt == null ? '' : txt).replace(/[\s\u00a0\u202f€]|EUR/gi, '').replace(/[−–]/g, '-');
    if (!s) return null;
    let neg = false;
    if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
    if (/^[+-]/.test(s)) { neg = neg !== (s[0] === '-'); s = s.slice(1); }
    if (/-$/.test(s)) { neg = !neg; s = s.slice(0, -1); }
    const lc = s.lastIndexOf(','), ld = s.lastIndexOf('.');
    if (lc >= 0 && ld >= 0) s = lc > ld ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (lc >= 0) s = s.replace(',', '.');
    if (!/^\d*(\.\d*)?$/.test(s) || !/\d/.test(s)) return null;
    const v = Math.round(Number(s) * 100);
    if (!Number.isSafeInteger(v) || v > 1e11) return null;
    return neg ? -v : v;
  };
  const amountInput = (c) => { const a = Math.abs(c); return Math.floor(a / 100) + (a % 100 ? ',' + pad(a % 100) : ''); };

  // ---------- Identifiants et texte ----------
  let seq = 0;
  const uid = () => Date.now().toString(36) + (seq++ % 1296).toString(36).padStart(2, '0') + Math.random().toString(36).slice(2, 8);
  const fold = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

  // ---------- Données de départ ----------
  const DEFAULTS = [
    ['dep-courses', 'dep', 'Courses', 'cart', 400], ['dep-restaurants', 'dep', 'Restaurants', 'fork', 80],
    ['dep-transport', 'dep', 'Transport', 'car', 150], ['dep-loisirs', 'dep', 'Loisirs', 'star', 100],
    ['dep-factures', 'dep', 'Factures', 'bulb', 120], ['dep-sante', 'dep', 'Santé', 'cross', 40],
    ['dep-cadeaux', 'dep', 'Cadeaux', 'gift', 50], ['dep-logement', 'dep', 'Logement', 'home', 750],
    ['dep-abonnements', 'dep', 'Abonnements', 'phone', 60], ['dep-assurances', 'dep', 'Assurances', 'umbrella', 90],
    ['dep-vetements', 'dep', 'Vêtements', 'shirt', 60], ['dep-divers', 'dep', 'Divers', 'box', 50],
    ['rec-salaire', 'rec', 'Salaire', 'bag', 2200], ['rec-autres', 'rec', 'Autres revenus', 'coins', 0],
    ['epa-livret', 'epa', 'Livret', 'wallet', 150], ['epa-projets', 'epa', 'Projets', 'target', 50],
    ['epa-placements', 'epa', 'Placements', 'trend', 50]
  ];
  const fresh = () => ({
    app: 'mon-budget', v: VERSION,
    cats: DEFAULTS.map(([id, t, name, icon, b], i) => ({ id, t, name, icon, pos: i, plan: [{ from: '2000-01', v: b * 100 }], start: 0, goal: 0, u: 0 })),
    ops: [], recs: [],
    paie: { on: true, day: 25, u: 0 },
    ref: { date: '', solde: 0, u: 0 }
  });

  // ---------- Lecture d'un fichier : on ne garde que ce qui est bien formé ----------
  const int = (x, d = 0) => (Number.isSafeInteger(x) ? x : d);
  const str = (x, n = 200) => (typeof x === 'string' ? x.slice(0, n) : '');
  const goodId = (x) => typeof x === 'string' && /^[A-Za-z0-9_-]{1,60}$/.test(x);
  const clean = (raw) => {
    if (!raw || typeof raw !== 'object' || raw.app !== 'mon-budget') throw new Error("Ce fichier n'est pas une sauvegarde de Mon budget.");
    if (int(raw.v, 0) > VERSION) throw new Error("Ce fichier vient d'une version plus récente de l'appli. Mets l'appli à jour sur cet appareil.");
    const list = (x) => (Array.isArray(x) ? x : []);
    const out = fresh();
    const cats = list(raw.cats).filter((c) => c && goodId(c.id) && TYPES.includes(c.t)).map((c) => {
      const plan = list(c.plan).filter((p) => p && isMonth(p.from) && Number.isSafeInteger(p.v) && p.v >= 0).map((p) => ({ from: p.from, v: p.v })).sort((a, b) => (a.from < b.from ? -1 : 1));
      const o = { id: c.id, t: c.t, name: str(c.name, 40) || 'Sans nom', icon: str(c.icon, 20), pos: int(c.pos), plan: plan.length ? plan : [{ from: '2000-01', v: 0 }], start: int(c.start), goal: Math.max(0, int(c.goal)), u: int(c.u) };
      if (c.off) o.off = true;
      return o;
    });
    if (cats.length) out.cats = cats;
    out.ops = list(raw.ops).filter((o) => o && goodId(o.id) && (o.del || (TYPES.includes(o.t) && goodId(o.cat) && Number.isSafeInteger(o.v) && isDate(o.date)))).map((o) => {
      if (o.del) return { id: o.id, del: true, u: int(o.u) };
      const r = { id: o.id, t: o.t, cat: o.cat, v: o.v, date: o.date, bm: isMonth(o.bm) ? o.bm : monthOf(o.date), note: str(o.note), u: int(o.u) };
      if (goodId(o.rec) && isMonth(o.occ)) { r.rec = o.rec; r.occ = o.occ; }
      return r;
    });
    out.recs = list(raw.recs).filter((r) => r && goodId(r.id) && (r.del || (TYPES.includes(r.t) && goodId(r.cat) && Number.isSafeInteger(r.v)))).map((r) => {
      if (r.del) return { id: r.id, del: true, u: int(r.u) };
      const skip = {};
      if (r.skip && typeof r.skip === 'object') Object.keys(r.skip).forEach((k) => { if (isMonth(k)) skip[k] = 1; });
      return { id: r.id, name: str(r.name, 60), t: r.t, cat: r.cat, v: r.v, day: Math.min(31, Math.max(1, int(r.day, 1))), from: isMonth(r.from) ? r.from : '2000-01', skip, u: int(r.u) };
    });
    if (raw.paie) out.paie = { on: raw.paie.on !== false, day: Math.min(31, Math.max(1, int(raw.paie.day, 25))), u: int(raw.paie.u) };
    if (raw.ref) out.ref = { date: isDate(raw.ref.date) ? raw.ref.date : '', solde: int(raw.ref.solde), u: int(raw.ref.u) };
    return out;
  };

  /** Fusionne deux jeux de données : pour chaque élément, la version la plus récente gagne. */
  const merge = (mine, other) => {
    const info = { added: 0, updated: 0, removed: 0, settings: 0, ahead: false };
    const lists = (key, onChange) => {
      const map = new Map(mine[key].map((x) => [x.id, x]));
      const theirs = new Set();
      other[key].forEach((x) => {
        theirs.add(x.id);
        const m = map.get(x.id);
        if (!m) { map.set(x.id, x); onChange(null, x); }
        else if (x.u > m.u) { map.set(x.id, x); onChange(m, x); }
        else if (m.u > x.u) info.ahead = true;
      });
      mine[key].forEach((x) => { if (!theirs.has(x.id) && !(x.u === 0 && key === 'cats')) info.ahead = true; });
      return [...map.values()];
    };
    const out = { app: 'mon-budget', v: VERSION };
    out.cats = lists('cats', () => { info.settings++; });
    out.ops = lists('ops', (m, x) => {
      if (x.del) { if (m && !m.del) info.removed++; }
      else if (!m || m.del) info.added++;
      else info.updated++;
    });
    out.recs = lists('recs', () => { info.settings++; });
    ['paie', 'ref'].forEach((k) => {
      if (other[k].u > mine[k].u) { out[k] = other[k]; info.settings++; }
      else { out[k] = mine[k]; if (mine[k].u > other[k].u) info.ahead = true; }
    });
    return { data: out, info };
  };

  // ---------- Calculs ----------
  const live = (d) => d.ops.filter((o) => !o.del);
  const catById = (d, id) => d.cats.find((c) => c.id === id) || null;
  const catsOf = (d, t, withOff) => d.cats.filter((c) => c.t === t && (withOff || !c.off)).sort((a, b) => a.pos - b.pos || (a.id < b.id ? -1 : 1));
  const planOf = (cat, ym) => {
    let v = cat.plan.length ? cat.plan[0].v : 0;
    cat.plan.forEach((p) => { if (p.from <= ym) v = p.v; });
    return v;
  };
  const withPlan = (cat, ym, v) => cat.plan.filter((p) => p.from < ym).concat([{ from: ym, v }]);
  /** Mois de budget d'une opération : une recette de fin de mois compte pour le mois suivant. */
  const budgetMonth = (d, t, date) => {
    const m = monthOf(date);
    return t === 'rec' && d.paie.on && Number(date.slice(8)) >= d.paie.day ? addMonths(m, 1) : m;
  };
  const monthOps = (d, ym) => live(d).filter((o) => o.bm === ym);
  const month = (d, ym) => {
    const ops = monthOps(d, ym);
    const by = {};
    const sum = { dep: 0, rec: 0, epa: 0 };
    ops.forEach((o) => { by[o.cat] = (by[o.cat] || 0) + o.v; sum[o.t] += o.v; });
    const rows = catsOf(d, 'dep', true).filter((c) => !c.off || by[c.id]).map((c) => {
      const spent = by[c.id] || 0, budget = c.off ? 0 : planOf(c, ym);
      return { cat: c, spent, budget, rest: budget - spent, ratio: budget > 0 ? spent / budget : (spent > 0 ? Infinity : 0) };
    });
    // Une dépense dont la catégorie est inconnue reste comptée dans le total.
    const known = new Set(d.cats.map((c) => c.id));
    const budget = rows.reduce((t, r) => t + r.budget, 0);
    return { ym, ops, by, sum, rows, budget, rest: budget - sum.dep, solde: sum.rec - sum.dep - sum.epa, orphan: ops.some((o) => !known.has(o.cat)) };
  };
  const daysLeft = (ym, today) => (ym < monthOf(today) ? 0 : ym > monthOf(today) ? lastDay(ym) : lastDay(ym) - Number(today.slice(8)) + 1);
  const effect = (o) => (o.t === 'rec' ? o.v : -o.v);
  /** Solde bancaire calculé ; null tant qu'aucun solde de départ n'a été donné. */
  const balance = (d) => (d.ref.date ? d.ref.solde + live(d).reduce((t, o) => t + (o.date > d.ref.date ? effect(o) : 0), 0) : null);
  /** Aligne le solde calculé sur celui de la banque, toutes les opérations saisies étant déjà comprises. */
  const alignRef = (d, bank, today) => {
    const cur = balance(d);
    if (cur !== null) return { date: d.ref.date, solde: d.ref.solde + (bank - cur) };
    const ops = live(d);
    const first = ops.reduce((m, o) => (o.date < m ? o.date : m), today);
    return { date: addDays(first, -1), solde: bank - ops.reduce((t, o) => t + effect(o), 0) };
  };
  const savings = (d, cat) => cat.start + live(d).reduce((t, o) => t + (o.cat === cat.id ? o.v : 0), 0);
  /** Échéances récurrentes arrivées et pas encore confirmées. */
  const due = (d, today) => {
    const cur = monthOf(today), out = [];
    const done = new Set(live(d).filter((o) => o.rec).map((o) => o.rec + '|' + o.occ));
    d.recs.filter((r) => !r.del).forEach((r) => {
      for (let i = 2; i >= 0; i--) {
        const m = addMonths(cur, -i);
        if (m < r.from || r.skip[m] || done.has(r.id + '|' + m)) continue;
        const date = m + '-' + pad(Math.min(r.day, lastDay(m)));
        if (date > today) continue;
        const twin = live(d).some((o) => !o.rec && o.cat === r.cat && o.v === r.v && Math.abs(daysBetween(o.date, date)) <= 6);
        out.push({ rec: r, occ: m, date, twin });
      }
    });
    return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  };
  /** Catégories de dépense, les plus utilisées des 90 derniers jours en premier. */
  const byUse = (d, t, today) => {
    const from = addDays(today, -90), n = {};
    live(d).forEach((o) => { if (o.date >= from) n[o.cat] = (n[o.cat] || 0) + 1; });
    return catsOf(d, t).map((c, i) => ({ c, i, n: n[c.id] || 0 })).sort((a, b) => b.n - a.n || a.i - b.i).map((x) => x.c);
  };

  // ---------- Import CSV ----------
  const parseCSV = (text) => {
    const t = text.replace(/^\ufeff/, '');
    const head = t.split(/\r?\n/).slice(0, 15).join('\n');
    const sep = [';', '\t', ','].map((s) => [s, head.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = [];
    let row = [], cell = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      if (q) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"' && cell === '') q = true;
      else if (c === sep) { row.push(cell.trim()); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cell.trim()); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell.trim()); rows.push(row); }
    return rows.filter((r) => r.some((x) => x !== ''));
  };
  const parseDay = (s) => {
    let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(s || ''), y, mo, da;
    if (m) [y, mo, da] = [m[1], m[2], m[3]];
    else {
      m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})(?!\d)/.exec(s || '');
      if (!m) return null;
      [da, mo, y] = [m[1], m[2], m[3].length === 2 ? '20' + m[3] : m[3]];
    }
    const out = y + '-' + pad(Number(mo)) + '-' + pad(Number(da));
    return isDate(out) ? out : null;
  };
  const WORDS = [
    [/carrefour|leclerc|lidl|intermarche|super ?u\b|hyper ?u\b|auchan|aldi|casino|monoprix|franprix|biocoop|picard|boulang/, 'dep-courses'],
    [/restaurant|brasserie|pizz|mcdo|mc donald|burger|kebab|sushi|creperie/, 'dep-restaurants'],
    [/total ?energ|esso|shell|avia|station|peage|autoroute|sncf|ratp|parking|garage/, 'dep-transport'],
    [/netflix|spotify|deezer|orange|sfr|bouygues|free mobile|free telecom|sosh|canal|disney/, 'dep-abonnements'],
    [/\bedf\b|engie|veolia|saur|suez|eau de/, 'dep-factures'], [/pharmacie|docteur|\bdr\b|dentiste|opticien|laboratoire/, 'dep-sante'],
    [/assurance|maif|macif|groupama|\bmma\b|\baxa\b|matmut/, 'dep-assurances'], [/loyer/, 'dep-logement'], [/salaire|\bpaie\b/, 'rec-salaire']
  ];
  /** Lit un relevé bancaire ou un export du tableur ; renvoie des lignes à vérifier. */
  const readStatement = (d, text) => {
    const rows = parseCSV(text);
    const find = (r, re, not) => r.findIndex((c) => re.test(fold(c)) && !(not && not.test(fold(c))));
    let h = rows.findIndex((r) => find(r, /\bdate\b/) >= 0 && find(r, /montant|debit|credit|amount/) >= 0);
    if (h < 0) throw new Error("Je n'ai pas reconnu les colonnes : il faut au moins une date et un montant.");
    const H = rows[h];
    const col = {
      date: find(H, /\bdate\b/), amount: find(H, /montant|amount/), debit: find(H, /debit/), credit: find(H, /credit/),
      cat: find(H, /^categorie/, /parent/), label: find(H, /libell|label|intitul|descri|detail|note/)
    };
    if (col.amount === col.debit || col.amount === col.credit) col.amount = -1;
    const body = rows.slice(h + 1);
    const byName = new Map(d.cats.filter((c) => !c.off).map((c) => [fold(c.name), c]));
    const signed = col.amount < 0 || col.cat < 0 || body.filter((r) => (parseAmount(r[col.amount]) || 0) < 0).length > body.length / 2;
    const learned = new Map();
    live(d).forEach((o) => { if (o.note) learned.set(fold(o.note), o.cat); });
    const seen = new Map();
    live(d).forEach((o) => { const k = o.date + '|' + effect(o); seen.set(k, (seen.get(k) || 0) + 1); });
    const lines = [];
    let skipped = 0;
    body.forEach((r) => {
      const date = parseDay(r[col.date]);
      let amt = null;
      if (col.amount >= 0) amt = parseAmount(r[col.amount]);
      else {
        const deb = col.debit >= 0 ? parseAmount(r[col.debit]) : null, cre = col.credit >= 0 ? parseAmount(r[col.credit]) : null;
        if (deb) amt = -Math.abs(deb); else if (cre) amt = Math.abs(cre);
      }
      if (!date || !amt) { skipped++; return; }
      const label = col.label >= 0 ? str(r[col.label]) : '';
      let cat = col.cat >= 0 ? byName.get(fold(r[col.cat])) || null : null;
      if (!cat && learned.has(fold(label))) cat = catById(d, learned.get(fold(label)));
      if (!cat && signed) { const w = WORDS.find(([re]) => re.test(fold(label))); if (w) cat = catById(d, w[1]); }
      if (cat && cat.off) cat = null;
      const line = { date, label, cat: cat ? cat.id : '' };
      // eff = effet sur le compte ; dans l'export du tableur, c'est la catégorie qui donne le sens.
      if (signed) line.eff = amt; else if (cat) line.eff = cat.t === 'rec' ? amt : -amt; else { line.eff = -amt; }
      const k = date + '|' + line.eff;
      line.dup = (seen.get(k) || 0) > 0;
      if (line.dup) seen.set(k, seen.get(k) - 1);
      lines.push(line);
    });
    return { lines, skipped };
  };
  const lineToOp = (d, line) => {
    const cat = catById(d, line.cat);
    const t = cat.t;
    return { t, cat: cat.id, v: t === 'rec' ? line.eff : -line.eff, date: line.date, bm: budgetMonth(d, t, line.date), note: line.label };
  };

  // ---------- Export Excel (écrit à la main : un .xlsx est un zip de fichiers XML) ----------
  const enc = (s) => new TextEncoder().encode(s);
  let table = null;
  const crc32 = (b) => {
    if (!table) table = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
    let c = 0xffffffff;
    for (let i = 0; i < b.length; i++) c = table[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const zip = (files) => {
    const parts = [], central = [];
    let off = 0;
    const le = (n, size) => Array.from({ length: size }, (_, i) => Math.floor(n / 256 ** i) & 255);
    files.forEach(([name, text]) => {
      const n = enc(name), b = enc(text), crc = crc32(b);
      const meta = [...le(20, 2), ...le(0x0800, 2), ...le(0, 2), ...le(0, 2), ...le(0x21, 2), ...le(crc, 4), ...le(b.length, 4), ...le(b.length, 4), ...le(n.length, 2), ...le(0, 2)];
      const local = new Uint8Array([0x50, 0x4b, 3, 4, ...meta]);
      parts.push(local, n, b);
      central.push(new Uint8Array([0x50, 0x4b, 1, 2, ...le(20, 2), ...meta, ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(0, 4), ...le(off, 4)]), n);
      off += local.length + n.length + b.length;
    });
    const csize = central.reduce((t, x) => t + x.length, 0);
    const end = new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...le(files.length, 2), ...le(files.length, 2), ...le(csize, 4), ...le(off, 4), 0, 0]);
    const all = [...parts, ...central, end];
    const out = new Uint8Array(all.reduce((t, x) => t + x.length, 0));
    let p = 0;
    all.forEach((x) => { out.set(x, p); p += x.length; });
    return out;
  };
  const xml = (s) => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const colName = (i) => { let s = ''; for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
  const serial = (s) => Math.round((Date.UTC(...s.split('-').map((x, i) => Number(x) - (i === 1 ? 1 : 0))) - Date.UTC(1899, 11, 30)) / 86400000);
  /** cellule : texte, {d:'2026-12-01'}, {e:centimes}, {f:'SUM(A1:A2)', e:centimes}, {b:texte gras} */
  const sheet = (rows, widths) => '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' +
    widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('') + '</cols><sheetData>' +
    rows.map((r, y) => `<row r="${y + 1}">` + r.map((c, x) => {
      const a = colName(x) + (y + 1);
      if (c === '' || c == null) return '';
      if (typeof c === 'string') return `<c r="${a}" t="inlineStr"${y === 0 ? ' s="1"' : ''}><is><t xml:space="preserve">${xml(c)}</t></is></c>`;
      if (c.b !== undefined) return `<c r="${a}" t="inlineStr" s="4"><is><t xml:space="preserve">${xml(c.b)}</t></is></c>`;
      if (c.d) return `<c r="${a}" s="2"><v>${serial(c.d)}</v></c>`;
      return `<c r="${a}" s="${c.f ? 5 : 3}">${c.f ? `<f>${xml(c.f)}</f>` : ''}<v>${c.e / 100}</v></c>`;
    }).join('') + '</row>').join('') + '</sheetData></worksheet>';
  const toXlsx = (d) => {
    const LABEL = { dep: 'Dépense', rec: 'Recette', epa: 'Épargne' };
    const nameOf = (id) => { const c = catById(d, id); return c ? c.name : 'Catégorie supprimée'; };
    const ops = live(d).slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.u - b.u));
    const s1 = [['Date', 'Type', 'Catégorie', 'Montant', 'Mois de budget', 'Note']].concat(ops.map((o) => [{ d: o.date }, LABEL[o.t], nameOf(o.cat), { e: o.v }, monthTitle(o.bm), o.note]));
    const months = [...new Set(ops.map((o) => o.bm))].sort();
    const sum = {};
    ops.forEach((o) => { const k = o.cat + '|' + o.bm; sum[k] = (sum[k] || 0) + o.v; });
    const s2 = [['Catégorie'].concat(months.map(monthTitle), ['Total'])];
    const last = colName(months.length);
    [['dep', 'Dépenses'], ['rec', 'Recettes'], ['epa', 'Épargne']].forEach(([t, title]) => {
      const ids = [...new Set(catsOf(d, t, true).map((c) => c.id).concat(ops.filter((o) => o.t === t).map((o) => o.cat)))].filter((id) => ops.some((o) => o.cat === id && o.t === t));
      if (!ids.length) return;
      s2.push([{ b: title }]);
      const top = s2.length + 1;
      ids.forEach((id) => {
        const vals = months.map((m) => sum[id + '|' + m] || 0), y = s2.length + 1;
        s2.push([nameOf(id)].concat(vals.map((v) => ({ e: v })), [{ f: `SUM(B${y}:${last}${y})`, e: vals.reduce((a, b) => a + b, 0) }]));
      });
      const bot = s2.length;
      const tot = months.map((m) => ids.reduce((a, id) => a + (sum[id + '|' + m] || 0), 0));
      s2.push([{ b: 'Total ' + title.toLowerCase() }].concat(tot.concat([tot.reduce((a, b) => a + b, 0)]).map((v, i) => ({ f: `SUM(${colName(i + 1)}${top}:${colName(i + 1)}${bot})`, e: v }))));
    });
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', NS = 'http://schemas.openxmlformats.org/', PK = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
    return zip([
      ['[Content_Types].xml', `${X}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${PK}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${PK}worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="${PK}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${PK}styles+xml"/></Types>`],
      ['_rels/.rels', `${X}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${X}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets><sheet name="Opérations" sheetId="1" r:id="rId1"/><sheet name="Bilan par mois" sheetId="2" r:id="rId2"/></sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/><Relationship Id="rId3" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', `${X}<styleSheet xmlns="${NS}spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/><numFmt numFmtId="165" formatCode="#,##0.00\\ &quot;€&quot;"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF264653"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="6"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" numFmtId="164" applyNumberFormat="1"/><xf xfId="0" numFmtId="165" applyNumberFormat="1"/><xf xfId="0" fontId="2" applyFont="1"/><xf xfId="0" fontId="2" numFmtId="165" applyFont="1" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
      ['xl/worksheets/sheet1.xml', sheet(s1, [13, 12, 24, 14, 18, 40])],
      ['xl/worksheets/sheet2.xml', sheet(s2, [26].concat(months.map(() => 16), [16]))]
    ]);
  };

  return {
    VERSION, MOIS, JOURS, NB, ymd, toDate, isDate, addDays, daysBetween, monthOf, addMonths, lastDay, monthName, monthShort, monthTitle, dayShort, dayMedium, dayLong, rangeText, cap,
    eur0, eur2, parseAmount, amountInput, uid, fold, fresh, clean, merge, live, catById, catsOf, planOf, withPlan, budgetMonth, monthOps, month, daysLeft, effect, balance, alignRef, savings, due, byUse,
    parseCSV, readStatement, lineToOp, toXlsx
  };
})();
if (typeof module !== 'undefined') module.exports = Core;
