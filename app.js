/* Mon budget : écrans et gestes. Les calculs sont dans core.js. */
'use strict';
(() => {
  const C = Core, NB = C.NB;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => C.ymd(new Date());
  const thisMonth = () => C.monthOf(today());
  const plural = (n, one, many) => (n === 0 ? 'Aucune ' + one : n === 1 ? '1 ' + one : n + ' ' + many);

  // ---------- Icônes ----------
  const CAT_ICONS = {
    cart: 'M4 5h2l2.2 10h9.6L20 8H7M9.5 19.5h.01M17 19.5h.01', fork: 'M6 4v6a2 2 0 0 0 4 0V4M8 4v16M16 20V4c-2 1.5-3 4-3 7h3',
    car: 'M5 17v-4l2-5h10l2 5v4M5 17h14M5 17v2M19 17v2M8 13.5h.01M16 13.5h.01', star: 'M12 4l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4 7.2 18.9l.9-5.4L4.2 9.7l5.4-.8z',
    bulb: 'M9.5 17h5M10.5 20h3M12 4a5.5 5.5 0 0 0-3.4 9.8c.6.6.9 1.3.9 2.2h5c0-.9.3-1.6.9-2.2A5.5 5.5 0 0 0 12 4z',
    cross: 'M12 8v8M8 12h8M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z',
    gift: 'M5 11h14v9H5zM4 8h16v3H4zM12 8v12M12 8c-1.5-3.5-5-3.5-5-1.5S9.5 8 12 8zm0 0c1.5-3.5 5-3.5 5-1.5S14.5 8 12 8z', home: 'M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6',
    phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2', umbrella: 'M12 4v1M4 13a8 8 0 0 1 16 0zM12 13v5.2a1.9 1.9 0 0 1-3.8 0',
    shirt: 'M8.5 4a3.5 3.5 0 0 0 7 0l5 3.5-2.3 3.5L17 10.2V20H7v-9.8L5.800 11 3.500 7.500z', box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
    bag: 'M4 8h16v11H4zM9 8V5.5h6V8M4 13h16', coins: 'M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM14.600 9.600a3.200 3.200 0 1 0 0 4.800M8.500 11h4M8.500 13h4',
    wallet: 'M4 7h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7V6a1 1 0 0 1 1-1h11M16 13h.01', target: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16zM12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8zM12 12h.01',
    trend: 'M4 17l5-5 4 3 7-8M15 7h5v5', heart: 'M12 19.500s-7.500-4.600-7.500-9.700A3.900 3.900 0 0 1 12 8a3.900 3.900 0 0 1 7.500 1.800c0 5.100-7.500 9.700-7.500 9.700z',
    child: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16zM9 10h.01M15 10h.01M8.500 14a4.200 4.200 0 0 0 7 0', paw: 'M12 12.500c-2.600 0-4.500 2.100-4.500 4.100 0 1.500 1.100 2.400 2.500 2.400.8 0 1.300-.3 2-.3s1.200.3 2 .3c1.400 0 2.500-.9 2.500-2.400 0-2-1.900-4.100-4.500-4.100zM5.500 11.500v-.8M9.300 8.300v-.8M14.700 8.300v-.8M18.500 11.500v-.8',
    plane: 'M4 12l16-7-5.500 15-3-6.500zM11.500 13.500L20 5', book: 'M12 7v12M12 7c-1.500-1.300-3.700-2-7-2v12c3.300 0 5.500.7 7 2 1.500-1.300 3.700-2 7-2V5c-3.300 0-5.500.7-7 2z',
    tool: 'M14.500 9.500L6 18M19 7.500a4 4 0 0 1-5.500 3.700 4 4 0 0 1 4-6.200l-2 2.500 1.300 1.300zM5 17l2 2', card: 'M4 6h16v12H4zM4 10h16M7.500 14.500h3',
    dots: 'M6 12h.01M12 12h.01M18 12h.01'
  };
  const UI = {
    left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6', down: 'M6 9l6 6 6-6', plus: 'M12 5v14M5 12h14', close: 'M6 6l12 12M18 6L6 18',
    pen: 'M5 19l1-4L16.500 4.500a1.800 1.800 0 0 1 2.500 2.500L8.500 17.500z', undo: 'M9 6L5 10l4 4M5 10h9a5 5 0 0 1 0 10h-3', next: 'M4 12h11M11 8l4 4-4 4M20 6v12',
    cal: 'M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM4 10h16M8 4v4M16 4v4', back: 'M9 6h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5-6zM12 10l4 4M16 10l-4 4',
    search: 'M11 5a6 6 0 1 0 0 12a6 6 0 1 0 0-12zM16 16l4 4', trash: 'M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10 11v5M14 11v5', up: 'M12 16V5M8 9l4-4 4 4M5 19h14', dl: 'M12 5v11M8 12l4 4 4-4M5 19h14',
    file: 'M7 4h7l4 4v12H7zM14 4v4h4', tablet: 'M5 5h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM11 16h2', shield: 'M12 4l7 3v5c0 4.200-3 7-7 8-4-1-7-3.800-7-8V7zM9 12l2.200 2.200L15 10.500',
    warn: 'M12 4l9 16H3zM12 10v4M12 17h.01', check: 'M5 12.500l4.500 4.500L19 7.500', house: 'M4 11l8-7 8 7M6 9.500V20h12V9.500', list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
    bars: 'M5 20V10M12 20V4M19 20v-7', sliders: 'M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12M16 5v4M10 10v4M18 15v4', share: 'M12 15V4M8.500 7L12 3.500 15.500 7M8 10H6v10h12V10h-2'
  };
  const svg = (d, size, sw) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke-width="${sw}" aria-hidden="true"><path d="${d}"></path></svg>`;
  const ui = (n, size = 22, sw = 2) => svg(UI[n], size, sw);
  const cico = (n, size = 22) => svg(CAT_ICONS[n] || CAT_ICONS.box, size, n === 'dots' ? 3 : 1.8);

  // ---------- Données de l'appareil ----------
  const K = { data: 'mon-budget.data', local: 'mon-budget.local', before: 'mon-budget.avant', broken: 'mon-budget.abime' };
  const FILE = 'Mon budget.json';
  let startMsg = '';
  const read = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const loadData = () => {
    const raw = read(K.data);
    if (!raw) return C.fresh();
    try { return C.clean(JSON.parse(raw)); } catch (e) {
      write(K.broken, raw);
      startMsg = "Les données de cet appareil sont illisibles. Ouvre ton fichier de sauvegarde dans Réglages.";
      return C.fresh();
    }
  };
  const loadLocal = () => { let l = {}; try { l = JSON.parse(read(K.local)) || {}; } catch (e) { /* réglages d'appareil perdus : sans conséquence */ } return Object.assign({ changed: 0, saved: 0, start: false, budgets: false, session: [] }, l); };
  let D = loadData(), L = loadLocal(), lastU = 0;
  const stamp = () => { lastU = Math.max(Date.now(), lastU + 1); return lastU; };
  const saveLocal = () => write(K.local, JSON.stringify(L));
  const store = () => {
    const ok = write(K.data, JSON.stringify(D)) && saveLocal();
    if (!ok) toast("Enregistrement impossible sur cet appareil : sauvegarde ton fichier maintenant.");
    return ok;
  };
  let asked = false;
  const changed = () => {
    L.changed = Date.now();
    if (!asked && navigator.storage && navigator.storage.persist) { asked = true; navigator.storage.persist().catch(() => {}); }
    return store();
  };
  const putOp = (o) => { o.u = stamp(); const i = D.ops.findIndex((x) => x.id === o.id); if (i < 0) D.ops.push(o); else D.ops[i] = o; changed(); };
  const killOp = (id) => { const i = D.ops.findIndex((x) => x.id === id); if (i < 0) return null; const old = D.ops[i]; D.ops[i] = { id, del: true, u: stamp() }; L.session = L.session.filter((x) => x !== id); changed(); return old; };
  const session = () => L.session.map((id) => D.ops.find((o) => o.id === id && !o.del)).filter(Boolean);
  const catName = (id) => { const c = C.catById(D, id); return c ? c.name : 'Catégorie supprimée'; };
  const catIcon = (id) => { const c = C.catById(D, id); return c ? c.icon : 'box'; };

  // ---------- Appareil ----------
  const ua = navigator.userAgent;
  const isPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const isPhone = /iPhone|iPod|Android.*Mobile/.test(ua);
  const isIOS = isPad || /iPhone|iPod/.test(ua);
  const installed = window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const here = isPad ? 'cet iPad' : /iPhone/.test(ua) ? 'cet iPhone' : isPhone ? 'ce téléphone' : 'cet ordinateur';
  const other = isPad ? "l'iPhone" : "l'iPad";

  const wideMq = matchMedia('(min-width: 740px)'), wide = () => wideMq.matches; // iPad : tout tient, rien n'est replié

  // ---------- Vue ----------
  const V = { ym: thisMonth(), allCats: false, allBudgets: false, filter: 'all', q: '', open: '', bank: '', imp: null, skipSave: false };
  let P = null; // saisie en cours
  const stack = [];
  const go = (h) => { if (location.hash === '#' + h) render(); else location.hash = h; };
  const back = (fallback) => { if (stack.length > 1) history.back(); else location.replace('#' + fallback); };

  // ---------- Petits morceaux ----------
  const backBtn = (to, label) => `<button type="button" class="sq" data-a="back" data-to="${to}" aria-label="${label || 'Retour'}">${ui('left')}</button>`;
  const monthHead = (over) => `<div class="head"><button type="button" class="sq" data-a="month" data-n="-1" aria-label="Mois précédent">${ui('left')}</button><div class="month"><small>${over}</small><h1>${C.monthTitle(V.ym)}</h1></div><button type="button" class="sq" data-a="month" data-n="1" aria-label="Mois suivant"${V.ym >= C.addMonths(thisMonth(), 1) ? ' disabled' : ''}>${ui('right')}</button></div>`;
  const state = (r) => (r.spent > r.budget ? 'r' : r.budget > 0 && r.ratio >= 0.85 ? 'a' : 'g');
  const noEur = (s) => s.replace(NB + '€', '');
  const sub = (title, to) => `<div class="head left">${backBtn(to || 'reglages')}<h1 class="title">${title}</h1></div>`;
  const when = (ts) => {
    if (!ts) return 'jamais';
    const d = new Date(ts), day = C.ymd(d), t = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
    const n = C.daysBetween(day, today());
    return n === 0 ? "aujourd'hui à " + t : n === 1 ? 'hier à ' + t : 'le ' + d.getDate() + ' ' + C.MOIS[d.getMonth()] + ' à ' + t;
  };
  const unsaved = () => L.changed > L.saved;

  // ---------- Accueil ----------
  const RING = 2 * Math.PI * 40;
  const watchRow = (r, ym) => {
    const s = state(r);
    return `<a href="#detail/${esc(r.cat.id)}/${ym}"><span class="ic ${s}">${cico(r.cat.icon)}</span><span class="grow"><span class="name clip">${esc(r.cat.name)}</span><span class="bar"><i class="${s}" style="width:${Math.round(Math.max(0, Math.min(1, r.ratio)) * 100)}%"></i></span></span><span class="amt"><b class="${r.rest < 0 ? 'red' : ''}">${C.eur0(r.rest)}</b><small>${noEur(C.eur0(r.spent))} / ${C.eur0(r.budget)}</small></span></a>`;
  };
  const installCard = () => (isIOS && !installed ? `<div class="info warn">${ui('share', 24, 1.8)}<div class="grow"><b>Installe l'appli avant de saisir.</b><br>Dans Safari : bouton Partager, puis « Sur l'écran d'accueil ». Ouvre-la ensuite depuis son icône : ce qui est saisi ici, dans Safari, n'y sera pas.</div></div>` : '');
  const startCard = () => {
    const s = [[L.budgets, 'reglages', 'Régler mes budgets', "Les montants actuels sont des exemples"], [!!D.ref.date, 'solde', 'Indiquer le solde de mon compte', 'Pour le contrôle en fin de point'], [C.live(D).length > 0, 'point', 'Faire mon premier point', '']];
    if (L.start || s.every((x) => x[0])) return '';
    return `<section class="card pad"><div class="h2"><h2>Pour démarrer</h2><button type="button" class="link" data-a="start-off">Masquer</button></div><div class="steps">${s.map(([ok, to, t, d], i) => `<a href="#${to}" class="${ok ? 'ok' : ''}"><span class="dot">${ok ? ui('check', 14, 3) : i + 1}</span><span class="grow"><span class="t">${t}</span>${d && !ok ? `<br><span class="small mute">${d}</span>` : ''}</span></a>`).join('')}</div>${C.live(D).length ? '' : `<p class="small mute">Déjà commencé sur ${other} ? <a href="#donnees" class="green"><b>Ouvre ton fichier</b></a></p>`}</section>`;
  };
  const saveLine = () => {
    if (!L.changed && !L.saved) return '';
    const old = unsaved() && (!L.saved || Date.now() - L.saved > 7 * 864e5);
    const txt = L.saved ? 'Dernière sauvegarde : ' + when(L.saved) : 'Pas encore de fichier de sauvegarde';
    return `<div class="info ${old ? 'warn' : 'plain'}"><span class="grow">${txt}${unsaved() && L.saved ? '. Des modifications plus récentes ne sont pas dans le fichier.' : ''}</span>${unsaved() ? '<button type="button" data-a="backup">Sauvegarder</button>' : ''}</div>`;
  };
  const pageAccueil = () => {
    const m = C.month(D, V.ym), cur = V.ym === thisMonth(), left = C.daysLeft(V.ym, today());
    const pct = m.budget > 0 ? Math.round((m.sum.dep / m.budget) * 100) : 0, arc = Math.max(0, Math.min(1, pct / 100)) * RING;
    const rows = m.rows.filter((r) => r.budget > 0 || r.spent !== 0).sort((a, b) => b.ratio - a.ratio || b.budget - a.budget);
    const info = !cur ? (V.ym < thisMonth() ? 'Mois terminé' : 'Mois à venir') : m.rest <= 0 ? (left === 1 ? 'Dernier jour du mois' : left + ' jours restants') : left === 1 ? 'Dernier jour du mois' : `${C.eur0(m.rest / left)} par jour · ${left} jours restants`;
    const val = C.eur0(m.rest), all = V.allCats || wide(), shown = all ? rows : rows.slice(0, 6);
    return `<div class="page duo">${monthHead('MON BUDGET')}${installCard()}<div class="cols"><div class="col">
      <section class="hero"><div><div class="lab">${m.rest < 0 ? 'Budget dépassé' : 'Reste à dépenser'}</div><div class="val${m.rest < 0 ? ' neg' : ''}${val.length > 6 ? ' long' : ''}">${val}</div><div class="lab">${info}</div></div>
      <div class="ring"><svg width="96" height="96" viewBox="0 0 96 96" role="img" aria-label="${pct} % du budget utilisé"><circle cx="48" cy="48" r="40" stroke="#3C5B67" stroke-width="10"></circle><circle cx="48" cy="48" r="40" stroke="#F4A28C" stroke-width="10" stroke-dasharray="${arc.toFixed(1)} ${RING.toFixed(1)}" transform="rotate(-90 48 48)"${arc ? '' : ' visibility="hidden"'}></circle></svg><div aria-hidden="true"><b>${pct}${NB}%</b><small>utilisé</small></div></div></section>
      <div class="three"><div><small>Recettes</small><b class="green">${C.eur0(m.sum.rec)}</b></div><div><small>Dépenses</small><b class="red">${C.eur0(m.sum.dep)}</b></div><div><small>Épargne</small><b class="blue">${C.eur0(m.sum.epa)}</b></div></div>
      ${unsaved() ? saveLine() : ''}${startCard()}</div><div class="col">
      <div class="h2"><h2>À surveiller</h2>${rows.length > 6 && !wide() ? `<button type="button" class="link" data-a="all-cats" aria-expanded="${V.allCats}">${V.allCats ? 'Réduire' : `Tout voir (${rows.length})`}</button>` : ''}</div>
      <div class="card list watch">${shown.map((r) => watchRow(r, V.ym)).join('') || '<p class="empty">Aucun budget réglé pour ce mois.</p>'}</div>${unsaved() ? '' : saveLine()}</div></div></div>`;
  };

  // ---------- Point de la semaine ----------
  const chipName = (n) => `<span${n.split(/\s/).some((w) => w.length > 10) && !/^Restaurants$/.test(n) ? ' class="lg"' : ''}>${esc(n)}</span>`;
  const firstCat = (t) => (P.order[t][0] ? P.order[t][0].id : '');
  const openPoint = (o) => {
    const order = {};
    ['dep', 'rec', 'epa'].forEach((t) => { order[t] = C.byUse(D, t, today()); });
    if (o) {
      if (!order[o.t].some((c) => c.id === o.cat) && C.catById(D, o.cat)) order[o.t].push(C.catById(D, o.cat));
      P = { order, edit: o.id, t: o.t, a: C.amountInput(o.v), cat: o.cat, neg: o.v < 0 && o.t !== 'rec', date: o.date, next: o.bm !== C.monthOf(o.date), note: o.note };
    } else {
      const s = session(), last = s[s.length - 1];
      P = { order, edit: '', t: 'dep', a: '', cat: '', neg: false, date: last ? last.date : today(), next: undefined, note: '' };
      P.cat = firstCat('dep');
    }
  };
  const pValue = () => C.parseAmount(P.a) || 0;
  const pNext = () => P.t === 'rec' && (P.next === undefined ? C.budgetMonth(D, 'rec', P.date) !== C.monthOf(P.date) : P.next);
  const pOk = () => pValue() > 0 && !!P.cat;
  const sessTotal = (ops) => {
    const s = { dep: 0, rec: 0, epa: 0 };
    ops.forEach((o) => { s[o.t] += o.v; });
    const types = [...new Set(ops.map((o) => o.t))];
    return types.length === 1 ? C.eur2(s[types[0]]) : C.eur2(s.dep) + ' de dépenses';
  };
  const parts = {
    seg: () => [['dep', 'Dépense'], ['rec', 'Recette'], ['epa', 'Épargne']].map(([t, l]) => `<button type="button" data-a="p-type" data-t="${t}" aria-pressed="${P.t === t}">${l}</button>`).join(''),
    strip: () => {
      const now = today(), n = Math.max(21, C.daysBetween(P.date, now) + 8), cur = C.monthOf(now);
      let h = '';
      for (let i = 0; i < n; i++) {
        const d = C.addDays(now, -i), [a, b] = C.dayShort(d).split(NB);
        h += `<button type="button" data-a="p-date" data-d="${d}" aria-pressed="${P.date === d}" aria-label="${C.dayLong(d)}"${C.monthOf(d) !== cur ? ' class="other"' : ''}><small>${a}</small><b>${b}</b></button>`;
      }
      return h + `<label>${ui('cal', 20, 1.8)}<input type="date" data-i="p-cal" max="${now}" value="${P.date}" aria-label="Choisir une date plus ancienne"></label>`;
    },
    amount: () => {
      const [i, d] = (P.a || '0').split(','), neg = P.neg && P.t !== 'rec';
      const txt = (neg ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, NB) + (d === undefined ? '' : ',' + d);
      return `<div class="amount${neg ? ' neg' : ''}${txt.length > 8 ? ' long' : ''}" aria-live="polite"><b>${txt}</b><i>€</i></div>`;
    },
    acts: () => `<button type="button" class="pill" data-a="p-note"${P.note ? ' aria-pressed="true"' : ''}>${ui('pen', 16, 1.8)}<span class="clip">${P.note ? esc(P.note) : 'Note'}</span></button>` +
      (P.t === 'rec' ? `<button type="button" class="pill" data-a="p-next" aria-pressed="${pNext()}">${ui('next', 16)}Compter pour ${C.monthName(C.addMonths(C.monthOf(P.date), 1))}</button>`
        : `<button type="button" class="pill" data-a="p-neg" aria-pressed="${P.neg}">${ui('undo', 16)}${P.t === 'epa' ? 'Retrait' : 'Remboursement'}</button>`),
    chips: () => {
      const all = P.order[P.t], many = all.length > (wide() ? 20 : 8), show = many ? all.slice(0, 7) : all;
      const chip = (c, on) => `<button type="button" data-a="p-cat" data-id="${esc(c.id)}" aria-pressed="${on}">${cico(c.icon)}${chipName(c.name)}</button>`;
      let h = show.map((c) => chip(c, c.id === P.cat)).join('');
      if (many) {
        const c = all.find((x) => x.id === P.cat && !show.includes(x));
        h += `<button type="button" data-a="p-more" aria-pressed="${!!c}"${c ? ` aria-label="Autres catégories, choisie : ${esc(c.name)}"` : ''}>${cico(c ? c.icon : 'dots')}${chipName(c ? c.name : 'Autres')}</button>`;
      }
      return h || '<p class="mute small" style="grid-column:1/-1">Aucune catégorie : ajoutes-en une dans Réglages.</p>';
    },
    sess: () => {
      if (P.edit) {
        const o = D.ops.find((x) => x.id === P.edit);
        return `<div class="grow"><b>Avant modification</b><small class="clip">${C.eur2(o.v)} · ${esc(catName(o.cat))} · ${C.dayMedium(o.date)}</small></div><button type="button" data-a="p-del">${ui('trash', 16, 1.8)}Supprimer</button>`;
      }
      const s = session(), l = s[s.length - 1];
      return `<div class="grow"><b>${plural(s.length, 'opération', 'opérations')}${s.length ? ` <span class="mute">·</span> ${sessTotal(s)}` : ''}</b><small class="clip">${l ? `Dernière : ${C.eur2(l.v)} · ${esc(catName(l.cat))} · ${C.dayShort(l.date)}${l.bm !== C.monthOf(l.date) ? ' · pour ' + C.monthName(l.bm) : ''}` : 'Saisis la première opération'}</small></div><button type="button" data-a="p-undo"${l ? '' : ' disabled'}>${ui('close', 16)}Annuler</button>`;
    },
    wide: () => `<div class="card list">${session().slice().reverse().map((o) => opRow(o, false)).join('') || '<p class="empty">Les opérations saisies pendant ce point s\'affichent ici.</p>'}</div>`,
    save: () => `<button type="button" class="btn main big" data-a="p-save"${pOk() ? '' : ' disabled'}>${P.edit ? 'Enregistrer la modification' : 'Enregistrer et suivante'}</button>`
  };
  const refresh = (...names) => names.forEach((n) => {
    const el = $(`[data-p="${n}"]`);
    if (!el) return;
    const sl = el.scrollLeft;
    el.innerHTML = parts[n]();
    if (n === 'strip') el.scrollLeft = sl;
  });
  const pagePoint = () => {
    if (!P) openPoint();
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del'];
    return `<div class="pt"><div class="head">${P.edit ? `<button type="button" class="sq" data-a="back" data-to="operations" aria-label="Fermer sans modifier">${ui('close')}</button>` : `<a class="sq" href="#accueil" aria-label="Fermer">${ui('close')}</a>`}<h1>${P.edit ? "Modifier l'opération" : 'Point de la semaine'}</h1>${P.edit ? '<span style="width:44px"></span>' : '<a class="end" href="#fin">Terminer</a>'}</div>
      <div class="pt-l"><div class="seg" role="group" aria-label="Type d'opération" data-p="seg">${parts.seg()}</div>
      <div class="strip" role="group" aria-label="Date de l'opération" data-p="strip">${parts.strip()}</div>
      <div data-p="amount" style="flex:none">${parts.amount()}</div><div class="acts" data-p="acts">${parts.acts()}</div>
      <div class="chips" role="group" aria-label="Catégorie" data-p="chips">${parts.chips()}</div></div>
      <div class="pt-r"><div class="sess" data-p="sess">${parts.sess()}</div>${P.edit ? '' : `<div class="wide" data-p="wide">${parts.wide()}</div>`}
      <div class="keys">${keys.map((k) => `<button type="button" data-a="p-key" data-k="${k}" aria-label="${k === 'del' ? 'Effacer' : k === ',' ? 'Virgule' : k}">${k === 'del' ? ui('back', 24, 1.8) : k}</button>`).join('')}</div>
      <div data-p="save" style="flex:none">${parts.save()}</div></div></div>`;
  };
  const press = (k) => {
    let a = P.a;
    const [i, d] = a.split(',');
    if (k === 'del') a = a.slice(0, -1);
    else if (k === ',') { if (d === undefined) a = (a || '0') + ','; }
    else if (d !== undefined) { if (d.length < 2) a += k; }
    else if (a === '0') a = k;
    else if (i.length < 6) a += k;
    P.a = a;
    refresh('amount', 'save');
  };
  const pSave = () => {
    if (!pOk()) return;
    const v = pValue(), m = C.monthOf(P.date);
    const o = { id: P.edit || C.uid(), t: P.t, cat: P.cat, v: P.neg && P.t !== 'rec' ? -v : v, date: P.date, bm: pNext() ? C.addMonths(m, 1) : m, note: P.note };
    if (P.edit) {
      const old = D.ops.find((x) => x.id === P.edit);
      if (old && old.rec) { o.rec = old.rec; o.occ = old.occ; }
      putOp(o); P = null; back('operations'); toast('Opération modifiée');
      return;
    }
    L.session.push(o.id);
    putOp(o);
    Object.assign(P, { a: '', neg: false, next: undefined, note: '' });
    refresh('amount', 'acts', 'sess', 'wide', 'save');
    const bar = $('.sess');
    if (bar) { bar.classList.remove('hit'); void bar.offsetWidth; bar.classList.add('hit'); }
  };

  // ---------- Fin du point ----------
  const bankBox = () => {
    const bal = C.balance(D), bank = C.parseAmount(V.bank);
    if (bal === null) return `<p class="small mute">Premier contrôle : une fois toutes tes opérations saisies, recopie le solde de ta banque. L'appli partira de là.</p><button type="button" class="btn line" data-a="bank-set"${bank === null ? ' disabled' : ''}>Partir de ce solde</button>`;
    const line = `<div class="pair"><span class="mute">Solde calculé par l'appli</span><span class="num">${C.eur2(bal)}</span></div>`;
    if (bank === null) return line;
    const gap = bank - bal;
    if (gap === 0) return line + `<div class="info" role="status">${ui('check')}<div>Le compte est bon, il ne manque rien.</div></div>`;
    return line + `<div class="info warn" role="status">${ui('warn', 22, 1.8)}<div>Écart de ${C.eur2(Math.abs(gap))} : il manque sans doute une ${gap < 0 ? 'dépense' : 'recette ou un remboursement'} de ce montant${gap > 0 ? ', ou une dépense est en double' : ''}.</div></div>
      <button type="button" class="btn line" data-a="bank-add" data-gap="${gap}">${ui('plus', 20)}Ajouter l'opération manquante</button><button type="button" class="btn text" data-a="bank-set">Accepter l'écart et repartir du solde de la banque</button>`;
  };
  const pageFin = () => {
    const s = session(), dues = C.due(D, today());
    const ds = s.map((o) => o.date).sort();
    return `<div class="page duo" style="padding-bottom:max(28px,env(safe-area-inset-bottom))"><div class="head left">${backBtn('point', 'Retour à la saisie')}<h1 class="title">Fin du point</h1></div><div class="cols"><div class="col">
      <section class="recap"><div class="grow"><small>${ds.length ? C.rangeText(ds[0], ds[ds.length - 1]) : C.cap(C.dayLong(today()))}</small><p>${plural(s.length, 'opération saisie', 'opérations saisies')}</p></div><div class="num">${s.length ? sessTotal(s).replace(' de dépenses', '') : ''}</div></section>
      ${dues.length ? `<section class="card pad stack"><h2 class="solo">Récurrentes à confirmer</h2><div class="stack" style="gap:10px">${dues.map((x) => `<div class="due"><button type="button" class="grow" data-a="due-edit" data-id="${esc(x.rec.id)}" data-m="${x.occ}"><b class="clip">${esc(x.rec.name)}</b><span class="small mute">${C.eur2(x.rec.v)} · prévue le ${Number(x.date.slice(8))}${x.occ !== thisMonth() ? ' ' + C.monthName(x.occ) : ''}${x.twin ? ' · <span class="amber">déjà saisie ?</span>' : ''}</span></button><button type="button" class="ok" data-a="due-ok" data-id="${esc(x.rec.id)}" data-m="${x.occ}">Confirmer</button></div>`).join('')}</div></section>` : ''}</div><div class="col">
      <section class="card pad stack" style="gap:10px"><h2 class="solo">Contrôle du solde</h2><label for="bank" class="small mute">Solde affiché par ta banque</label><div class="money"><input id="bank" data-i="bank" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${esc(V.bank)}" placeholder="0,00"><span>€</span></div><div class="stack" style="gap:10px" id="bank-box">${bankBox()}</div></section>
      <button type="button" class="btn main big" data-a="finish" style="margin-top:8px">${ui('up', 20)}Enregistrer et terminer</button>${V.skipSave ? '<button type="button" class="btn text" data-a="finish-nosave">Terminer sans sauvegarder le fichier</button>' : ''}</div></div></div>`;
  };
  const confirmDue = (id, occ, v, date) => {
    const r = D.recs.find((x) => x.id === id && !x.del), day = date || (occ + '-' + String(Math.min(r.day, C.lastDay(occ))).padStart(2, '0'));
    const o = { id: C.uid(), t: r.t, cat: r.cat, v: v || r.v, date: day, bm: C.budgetMonth(D, r.t, day), note: r.name, rec: r.id, occ };
    L.session.push(o.id); putOp(o); render(true);
    toast(`${r.name} : ${C.eur2(o.v)}`, 'Annuler', () => { killOp(o.id); render(true); });
  };

  // ---------- Opérations ----------
  const LOOK = { dep: ['', ''], rec: ['g', 'green'], epa: ['b', 'blue'] };
  const signed = (o) => (o.t === 'epa' ? C.eur2(o.v) : (C.effect(o) < 0 ? '−' : '+') + C.eur2(Math.abs(o.v)));
  const opSub = (o) => {
    const y = o.date.slice(0, 4) !== today().slice(0, 4) ? ' ' + o.date.slice(0, 4) : '';
    return [C.dayMedium(o.date) + y, o.bm !== C.monthOf(o.date) ? 'pour ' + C.monthName(o.bm) : '', o.t === 'epa' ? (o.v < 0 ? 'Retrait' : 'Épargne') : o.t === 'dep' && o.v < 0 ? 'Remboursement' : '', o.note].filter(Boolean).map(esc).join(' · ');
  };
  const opRow = (o, open) => `<div><button type="button" class="op" data-a="op" data-id="${esc(o.id)}" aria-expanded="${open}"><span class="ic ${LOOK[o.t][0]}">${cico(catIcon(o.cat))}</span><span class="grow"><b class="clip">${esc(catName(o.cat))}</b><small class="clip">${opSub(o)}</small></span><span class="num ${o.t === 'dep' && o.v < 0 ? 'green' : LOOK[o.t][1]}">${signed(o)}</span></button>${open ? `<div class="op-acts"><button type="button" data-a="op-edit" data-id="${esc(o.id)}">${ui('pen', 16, 1.8)}Modifier</button><button type="button" class="del" data-a="op-del" data-id="${esc(o.id)}">${ui('trash', 16, 1.8)}Supprimer</button></div>` : ''}</div>`;
  const newest = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.u - a.u);
  const opsList = () => {
    const q = C.fold(V.q);
    const ops = (q ? C.live(D) : C.monthOps(D, V.ym)).filter((o) => (V.filter === 'all' || o.t === V.filter) && (!q || C.fold(catName(o.cat) + ' ' + o.note + ' ' + C.eur2(o.v).replace(/\u00a0/g, '') + ' ' + C.dayLong(o.date)).includes(q))).sort(newest);
    const cut = ops.slice(0, 300);
    return `<p class="small mute">${plural(ops.length, 'opération', 'opérations')}${q ? ' trouvée' + (ops.length > 1 ? 's' : '') + ', tous mois confondus' : ' en ' + C.monthName(V.ym)}</p><div class="card list">${cut.map((o) => opRow(o, V.open === o.id)).join('') || `<p class="empty">${q ? 'Rien ne correspond à cette recherche.' : 'Rien à afficher pour ce mois.'}</p>`}</div>`;
  };
  const pageOperations = () => `<div class="page"><div class="head"><h1 class="title">Opérations</h1><button type="button" class="pill" style="border-radius:14px;font-size:14px" data-a="pick-month">${C.monthTitle(V.ym)}${ui('down', 18)}</button></div>
    <label class="search">${ui('search', 20)}<input type="search" data-i="q" placeholder="Rechercher" aria-label="Rechercher une opération" autocomplete="off" enterkeyhint="search" value="${esc(V.q)}"></label>
    <div class="filters" role="group" aria-label="Filtrer par type">${[['all', 'Toutes'], ['dep', 'Dépenses'], ['rec', 'Recettes'], ['epa', 'Épargne']].map(([id, l]) => `<button type="button" class="pill" data-a="filter" data-f="${id}" aria-pressed="${V.filter === id}">${l}</button>`).join('')}</div>
    <div id="ops" class="stack">${opsList()}</div></div>`;

  // ---------- Bilan ----------
  const versus = (n, ym) => { const r = Math.round(n / 100), p = C.monthShort(C.addMonths(ym, -1)); return r === 0 ? { c: 'mute', t: 'comme en ' + p, a: C.eur0(0) } : { c: r > 0 ? 'amber' : 'green', t: `${r > 0 ? '+' : ''}${C.eur0(r * 100)} vs ${p}`, a: (r > 0 ? '+' : '') + C.eur0(r * 100) }; };
  const pageBilan = () => {
    const m = C.month(D, V.ym), prevYm = C.addMonths(V.ym, -1), p = C.month(D, prevYm), hasPrev = p.ops.length > 0;
    const over = m.rows.filter((r) => r.budget > 0 && r.spent > r.budget).length, dv = Math.round((m.sum.dep - p.sum.dep) / 100);
    const act = m.rows.filter((r) => r.spent !== 0 || (p.by[r.cat.id] || 0) !== 0).sort((a, b) => a.rest - b.rest);
    const none = m.rows.filter((r) => !act.includes(r) && r.budget > 0);
    return `<div class="page duo">${monthHead('BILAN DU MOIS')}<div class="cols"><div class="tiles">
      <div class="tile s"><small>Solde du mois</small><b>${C.eur0(m.solde)}</b><p>recettes − dépenses − épargne</p></div>
      <div class="tile g"><small>Taux d'épargne</small><b>${m.sum.rec > 0 ? Math.round((m.sum.epa / m.sum.rec) * 100) + NB + '%' : '–'}</b><p>${m.sum.rec > 0 ? `${C.eur0(m.sum.epa)} sur ${C.eur0(m.sum.rec)}` : 'pas encore de recette'}</p></div>
      <div class="tile ${hasPrev && dv > 0 ? 'r' : hasPrev && dv < 0 ? 'g' : ''}"><small>Dépenses</small><b>${hasPrev ? (dv > 0 ? '+' : '') + C.eur0(dv * 100) : '–'}</b><p>${hasPrev ? 'par rapport à ' + C.monthName(prevYm) : 'rien en ' + C.monthName(prevYm) + ' pour comparer'}</p></div>
      <div class="tile"><small>Dépassements</small><b>${over}</b><p>${over > 1 ? 'catégories' : 'catégorie'} au-dessus du budget</p></div></div>
      <div class="col"><div class="h2"><h2>Par catégorie</h2><span class="mute" style="font-size:12px">reste · évolution</span></div>
      <div class="card list">${act.map((r) => { const v = versus(r.spent - (p.by[r.cat.id] || 0), V.ym); return `<a class="bl" href="#detail/${esc(r.cat.id)}/${V.ym}"><span class="grow"><b class="clip">${esc(r.cat.name)}</b><small>${noEur(C.eur0(r.spent))} / ${C.eur0(r.budget)}</small></span><span class="v"><b class="${r.rest < 0 ? 'red' : ''}">${C.eur0(r.rest)}</b>${hasPrev ? `<small class="${v.c}">${v.t}</small>` : ''}</span><span class="mute">${ui('right', 18)}</span></a>`; }).join('') || '<p class="empty">Aucune dépense ce mois-ci.</p>'}</div>
      ${none.length && act.length ? `<p class="small mute">Sans dépense : ${none.map((r) => esc(r.cat.name)).join(', ')}.</p>` : ''}</div></div></div>`;
  };
  const pageDetail = (id, ym) => {
    const cat = C.catById(D, id);
    if (!cat || !ym || !/^\d{4}-\d{2}$/.test(ym)) return pageBilan();
    const m = C.month(D, ym), prev = C.addMonths(ym, -1), p = C.month(D, prev), spent = m.by[id] || 0, budget = cat.off ? 0 : C.planOf(cat, ym), rest = budget - spent;
    const s = state({ spent, budget, ratio: budget ? spent / budget : 0 }), v = versus(spent - (p.by[id] || 0), ym);
    const ops = m.ops.filter((o) => o.cat === id).sort(newest);
    return `<div class="page"><div class="head left">${backBtn('bilan')}<div class="grow"><h1 class="clip" style="font-family:var(--num);font-size:22px">${esc(cat.name)}</h1><div class="small mute">${C.monthTitle(ym)}</div></div></div>
      <section class="card stack" style="padding:16px"><div class="pair"><div><div class="mute" style="font-size:12px;font-weight:500">Dépensé</div><div class="num big" style="font-size:32px">${C.eur2(spent)}</div></div><div class="small mute">${budget ? `sur ${C.eur0(budget)} de budget` : 'sans budget'}</div></div>
      <div class="bar" style="height:8px;border-radius:4px"><i class="${s}" style="width:${budget ? Math.max(0, Math.min(100, Math.round((spent / budget) * 100))) : spent > 0 ? 100 : 0}%"></i></div>
      <div class="two"><div><small>${rest < 0 ? 'Dépassement' : 'Reste'}</small><b class="${rest < 0 ? 'red' : ''}">${C.eur0(Math.abs(rest))}</b></div><div><small>Depuis ${C.monthName(prev)}</small><b class="${v.c}">${p.ops.length ? v.a : '–'}</b></div></div></section>
      <div class="h2"><h2>Opérations du mois</h2><span class="small mute">${plural(ops.length, 'opération', 'opérations')}</span></div>
      <div class="card list">${ops.map((o) => `<button type="button" class="op" style="padding:12px 16px" data-a="op-edit" data-id="${esc(o.id)}" aria-label="Modifier : ${C.dayMedium(o.date)}, ${C.eur2(o.v)}"><span class="grow"><b>${C.dayMedium(o.date)}</b>${o.note ? `<small class="clip">${esc(o.note)}</small>` : ''}</span><span class="num ${o.v < 0 ? 'green' : ''}">${C.eur2(o.v)}</span></button>`).join('') || '<p class="empty">Aucune opération dans cette catégorie ce mois-ci.</p>'}</div>
      <button type="button" class="btn line" data-a="see-ops" data-m="${ym}">Voir toutes les opérations</button></div>`;
  };

  // ---------- Réglages ----------
  const planRow = (c, ym) => `<div class="set"><button type="button" class="grow" data-a="cat-edit" data-id="${esc(c.id)}"><span class="ic">${cico(c.icon)}</span><span class="grow clip">${esc(c.name)}</span></button><button type="button" class="val" data-a="plan" data-id="${esc(c.id)}" aria-label="Modifier le montant de ${esc(c.name)}">${C.eur0(C.planOf(c, ym))}</button></div>`;
  const planSum = (t, ym) => C.catsOf(D, t).reduce((s, c) => s + C.planOf(c, ym), 0);
  const line = (to, label, val) => `<a class="row" href="#${to}"><span>${label}</span><span>${val}${ui('right', 20)}</span></a>`;
  const pageReglages = () => {
    const ym = thisMonth(), deps = C.catsOf(D, 'dep').sort((a, b) => C.planOf(b, ym) - C.planOf(a, ym) || a.pos - b.pos), bal = C.balance(D), n = D.recs.filter((r) => !r.del).length;
    return `<div class="page duo"><h1 class="title">Réglages</h1><div class="cols"><div class="col">
      <div class="h2"><h2>Budgets par catégorie</h2>${deps.length > 4 && !wide() ? `<button type="button" class="link" data-a="all-budgets" aria-expanded="${V.allBudgets}">${V.allBudgets ? 'Réduire' : `Tout voir (${deps.length})`}</button>` : ''}</div>
      <div class="card list">${(V.allBudgets || wide() ? deps : deps.slice(0, 4)).map((c) => planRow(c, ym)).join('')}<div class="total"><span>Budget total du mois</span><b>${C.eur0(planSum('dep', ym))}</b></div></div>
      <button type="button" class="btn dash" data-a="cat-new" data-t="dep">${ui('plus', 20)}Ajouter une catégorie</button>
      ${L.budgets ? '' : '<div class="info warn"><span class="grow">Ces montants sont des exemples. Appuie sur un montant pour le changer.</span><button type="button" data-a="budgets-ok">C\'est bon</button></div>'}</div><div class="col">
      <h2 class="solo">Autres réglages</h2><div class="card list">${line('recettes', 'Recettes prévues', C.eur0(planSum('rec', ym)))}${line('paie', 'Paie de fin de mois', D.paie.on ? 'mois suivant' : 'même mois')}${line('epargne', "Objectifs d'épargne", C.eur0(planSum('epa', ym)) + ' par mois')}${line('recurrentes', 'Opérations récurrentes', n || 'aucune')}${line('solde', 'Solde du compte', bal === null ? 'à indiquer' : C.eur2(bal))}${line('donnees', 'Données et sauvegarde', unsaved() ? (L.saved ? 'à mettre à jour' : 'à faire') : L.saved ? when(L.saved).replace(/ à .*/, '') : 'jamais')}</div></div></div></div>`;
  };
  const pageRecettes = () => `<div class="page">${sub('Recettes prévues')}<div class="card list">${C.catsOf(D, 'rec').map((c) => planRow(c, thisMonth())).join('')}<div class="total"><span>Total prévu par mois</span><b>${C.eur0(planSum('rec', thisMonth()))}</b></div></div><button type="button" class="btn dash" data-a="cat-new" data-t="rec">${ui('plus', 20)}Ajouter une recette</button></div>`;
  const pagePaie = () => `<div class="page">${sub('Paie de fin de mois')}<section class="card pad stack"><div class="pair" style="align-items:center"><span id="paie-l" style="font-size:15px;font-weight:600">Compter les recettes de fin de mois pour le mois suivant</span><button type="button" class="switch" role="switch" aria-checked="${D.paie.on}" aria-labelledby="paie-l" data-a="paie"></button></div>
    ${D.paie.on ? `<label class="field">À partir du<select data-i="paie-day">${Array.from({ length: 17 }, (_, i) => i + 15).map((d) => `<option value="${d}"${d === D.paie.day ? ' selected' : ''}>${d} du mois</option>`).join('')}</select></label>` : ''}</section>
    <p class="small mute">${D.paie.on ? `Exemple : un salaire reçu le 28 décembre compte pour le budget de janvier. Sa vraie date reste enregistrée pour le contrôle du solde. Tu peux changer d'avis opération par opération au moment de la saisie.` : 'Chaque recette compte pour le mois de sa date.'}</p></div>`;
  const pageEpargne = () => `<div class="page">${sub("Objectifs d'épargne")}${C.catsOf(D, 'epa').map((c) => {
    const s = C.savings(D, c), pct = c.goal > 0 ? Math.max(0, Math.min(100, Math.round((s / c.goal) * 100))) : 0;
    return `<section class="card" style="padding-bottom:14px">${planRow(c, thisMonth())}<div style="padding:4px 16px 0" class="stack"><div class="pair"><span class="mute">Solde estimé</span><span class="num">${C.eur0(s)}${c.goal ? ` <span class="mute" style="font-weight:500">/ ${C.eur0(c.goal)}</span>` : ''}</span></div>${c.goal ? `<div class="bar"><i class="b" style="width:${pct}%"></i></div>` : ''}</div></section>`;
  }).join('')}<p class="small mute">Le montant à droite est l'objectif par mois. Appuie sur le nom d'un compte pour indiquer son solde de départ et son objectif total.</p><button type="button" class="btn dash" data-a="cat-new" data-t="epa">${ui('plus', 20)}Ajouter un compte d'épargne</button></div>`;
  const pageRecurrentes = () => {
    const rs = D.recs.filter((r) => !r.del).sort((a, b) => a.day - b.day);
    return `<div class="page">${sub('Opérations récurrentes')}<div class="card list">${rs.map((r) => `<button type="button" class="op" data-a="rec-edit" data-id="${esc(r.id)}"><span class="ic ${LOOK[r.t][0]}">${cico(catIcon(r.cat))}</span><span class="grow"><b class="clip">${esc(r.name)}</b><small class="clip">le ${r.day} · ${esc(catName(r.cat))}</small></span><span class="num ${LOOK[r.t][1]}">${C.eur2(r.v)}</span></button>`).join('') || '<p class="empty">Loyer, abonnements, assurances, salaire : ce que tu ajoutes ici te sera proposé à la fin de chaque point, à confirmer d\'une touche.</p>'}</div><button type="button" class="btn dash" data-a="rec-new">${ui('plus', 20)}Ajouter une récurrente</button></div>`;
  };
  const pageSolde = () => {
    const bal = C.balance(D);
    return `<div class="page">${sub('Solde du compte')}<section class="card pad stack">${bal === null ? '' : `<div class="pair"><span class="mute">Solde calculé par l'appli</span><span class="num" style="font-size:22px">${C.eur2(bal)}</span></div>`}<form class="stack" data-f="solde"><label for="solde" class="small mute">Solde affiché par ta banque</label><div class="money"><input id="solde" name="v" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="0,00"><span>€</span></div><button class="btn main">${bal === null ? 'Partir de ce solde' : 'Recaler sur ce solde'}</button></form></section>
      <p class="small mute">Pour un solde juste, saisis d'abord toutes les opérations déjà passées à la banque. L'appli suit ensuite chaque dépense, recette et versement d'épargne pour comparer à la fin du point.</p></div>`;
  };
  const span = () => {
    const ms = [...new Set(C.live(D).map((o) => o.bm))].sort();
    if (!ms.length) return '';
    const a = ms[0], b = ms[ms.length - 1], y = (m) => ' ' + m.slice(0, 4);
    if (a === b) return ' · ' + C.monthName(a) + y(a);
    const same = a.slice(0, 4) === b.slice(0, 4);
    return ' · ' + (ms.length === 2 && C.addMonths(a, 1) === b ? `${C.monthName(a)}${same ? '' : y(a)} et ${C.monthName(b)}${y(b)}` : `de ${C.monthName(a)}${same ? '' : y(a)} à ${C.monthName(b)}${y(b)}`);
  };
  const pageDonnees = () => `<div class="page duo">${sub('Mes données')}<div class="cols"><div class="col"><div class="info">${ui('shield', 24, 1.8)}<div>Tes opérations restent sur tes appareils et dans ton fichier. Rien n'est envoyé sur un serveur.</div></div>
    <section class="card pad" style="display:flex;align-items:center;gap:12px"><span class="ic">${isPad ? ui('tablet', 22, 1.8) : cico('phone')}</span><div class="grow"><h2 class="solo">Sur ${here}</h2><p class="small mute" style="margin-top:2px">${plural(C.live(D).length, 'opération', 'opérations')}${span()}</p></div></section>
    <section class="card pad stack"><h2 class="solo">Fichier de sauvegarde</h2><div style="display:flex;align-items:center;gap:12px"><span class="ic b">${ui('file', 22, 1.8)}</span><div class="grow"><b style="font-weight:600">${FILE}</b><p class="small mute" style="margin-top:2px">${L.saved ? 'Enregistré ' + when(L.saved) : 'Pas encore enregistré'}${unsaved() && L.saved ? ' · à mettre à jour' : ''}</p></div></div>
    <button type="button" class="btn main" data-a="backup">${ui('up', 20)}${isIOS ? 'Enregistrer dans iCloud Drive' : 'Enregistrer le fichier'}</button><button type="button" class="btn line" data-a="open-file">${ui('dl', 20)}Ouvrir un fichier</button>
    ${isIOS ? '<p class="small mute">Dans la feuille de partage, choisis « Enregistrer dans Fichiers », puis iCloud Drive. Accepte de remplacer le fichier précédent.</p>' : ''}</section></div><div class="col">
    <section class="card pad" style="display:flex;align-items:center;gap:12px"><span class="ic">${isPad ? cico('phone') : ui('tablet', 22, 1.8)}</span><div class="grow"><h2 class="solo">Sur ${other}</h2><p class="small mute" style="margin-top:2px">Ouvre le même fichier depuis l'appli : les opérations sont fusionnées, sans doublon.</p></div></section>
    <div class="card list"><button type="button" class="row" data-a="open-csv"><span>Importer un relevé bancaire (.csv)</span><span>${ui('right', 20)}</span></button><button type="button" class="row" data-a="xlsx"><span>Exporter vers Excel (.xlsx)</span><span>${ui('right', 20)}</span></button></div>
    <button type="button" class="btn text" data-a="wipe">Tout effacer sur ${here}</button></div></div></div>`;

  // ---------- Import CSV ----------
  const catOptions = (sel, types) => (types || ['dep', 'rec', 'epa']).map((t) => `<optgroup label="${{ dep: 'Dépenses', rec: 'Recettes', epa: 'Épargne' }[t]}">${C.catsOf(D, t).map((c) => `<option value="${esc(c.id)}"${c.id === sel ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</optgroup>`).join('');
  const impReady = () => V.imp.lines.filter((l) => l.on && l.cat).length;
  const impBtn = () => { const n = impReady(), todo = V.imp.lines.filter((l) => l.on && !l.cat).length; return `<button type="button" class="btn main big" data-a="imp-ok"${n ? '' : ' disabled'}>Ajouter ${n === 1 ? '1 opération' : n + ' opérations'}</button>${todo ? `<p class="small mute" style="text-align:center">${todo === 1 ? '1 ligne sans catégorie sera ignorée' : todo + ' lignes sans catégorie seront ignorées'}.</p>` : ''}`; };
  const pageImport = () => {
    if (!V.imp) return pageDonnees();
    const { lines, skipped } = V.imp, dups = lines.filter((l) => l.dup).length;
    return `<div class="page">${sub('Vérifier avant import', 'donnees')}<p class="small mute">${plural(lines.length, 'ligne lue', 'lignes lues')}${skipped ? `, ${skipped} ignorée${skipped > 1 ? 's' : ''} (sans date ou montant)` : ''}. ${dups ? `${dups} déjà saisie${dups > 1 ? 's' : ''}, décochée${dups > 1 ? 's' : ''}.` : ''}</p>
      <div class="card list">${lines.map((l, i) => `<div class="imp"><input type="checkbox" data-i="imp-on" data-n="${i}"${l.on ? ' checked' : ''} aria-label="Importer cette ligne"><div class="grow"><b class="clip" style="display:block;font-weight:600">${esc(l.label) || 'Sans libellé'}</b><small class="mute">${C.dayMedium(l.date)} ${l.date.slice(0, 4)}${l.dup ? ' · <span class="amber">déjà saisie</span>' : ''}</small></div><span class="num ${l.eff > 0 ? 'green' : ''}">${l.eff > 0 ? '+' : ''}${C.eur2(l.eff)}</span><select class="sel${l.cat ? '' : ' todo'}" data-i="imp-cat" data-n="${i}" aria-label="Catégorie"><option value="">À classer</option>${catOptions(l.cat)}</select></div>`).join('')}</div><div class="stack" id="imp-btn">${impBtn()}</div></div>`;
  };

  // ---------- Affichage ----------
  const PAGES = { accueil: pageAccueil, point: pagePoint, fin: pageFin, operations: pageOperations, bilan: pageBilan, detail: pageDetail, reglages: pageReglages, recettes: pageRecettes, paie: pagePaie, epargne: pageEpargne, recurrentes: pageRecurrentes, solde: pageSolde, donnees: pageDonnees, import: pageImport };
  const TAB = { accueil: 'accueil', operations: 'operations', bilan: 'bilan', detail: 'bilan' };
  const route = () => { const [p, ...a] = decodeURIComponent(location.hash.slice(1)).split('/'); return PAGES[p] ? [p, ...a] : ['accueil']; };
  let shown = '';
  const nav = (page) => {
    const n = $('#nav'), full = page === 'point' || page === 'fin', tab = TAB[page] || 'reglages';
    n.hidden = full;
    document.body.classList.toggle('nonav', full);
    document.body.classList.toggle('onpt', page === 'point');
    const t = (id, ic, l) => `<a href="#${id}"${tab === id ? ' aria-current="page"' : ''}>${ui(ic, 24)}${l}</a>`;
    n.innerHTML = `<div>${t('accueil', 'house', 'Accueil')}${t('operations', 'list', 'Opérations')}<a href="#point" class="add" aria-label="Saisir des opérations">${ui('plus', 28)}</a>${t('bilan', 'bars', 'Bilan')}${t('reglages', 'sliders', 'Réglages')}</div>`;
  };
  function render(keep) {
    const [page, ...args] = route(), key = location.hash, y = window.scrollY, strip = $('.strip'), sl = strip ? strip.scrollLeft : 0;
    $('#app').innerHTML = PAGES[page](...args);
    nav(page);
    if (keep === true && shown === key) { window.scrollTo(0, y); if ($('.strip')) $('.strip').scrollLeft = sl; }
    else {
      window.scrollTo(0, 0);
      const s = $('.strip'), on = s && s.querySelector('[aria-pressed=true]');
      if (on) { const a = s.getBoundingClientRect(), b = on.getBoundingClientRect(); if (b.left < a.left + 20) s.scrollLeft -= a.left + a.width / 2 - b.left; }
    }
    shown = key;
  }
  window.addEventListener('hashchange', () => {
    const h = location.hash;
    if (stack.length > 1 && stack[stack.length - 2] === h) stack.pop(); else stack.push(h);
    if (stack.length > 60) stack.splice(0, 30);
    const [page] = route();
    if (page !== 'point') P = null;
    else if (!P) openPoint();
    if (page !== 'operations') V.open = '';
    if (page !== 'fin') V.skipSave = false;
    if ($('#sheet').open) $('#sheet').close();
    if (performance.now() - toastAt > 400) $('#toast').classList.remove('on');
    render();
    $('#app').focus({ preventScroll: true });
  });

  // ---------- Message et feuille du bas ----------
  let tt = 0, undoFn = null, toastAt = 0;
  function toast(msg, action, fn) {
    const t = $('#toast');
    undoFn = fn || null;
    t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button" data-a="toast">${esc(action)}</button>` : ''}`;
    t.classList.add('on');
    toastAt = performance.now();
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove('on'), action ? 7000 : 3200);
  }
  const sheet = (title, body) => {
    const s = $('#sheet');
    s.innerHTML = `<div class="in"><div class="head"><h2 id="sheet-title" class="grow">${title}</h2><button type="button" class="sq" data-a="close" aria-label="Fermer">${ui('close')}</button></div>${body}</div>`;
    if (!s.open) s.showModal();
    s.scrollTop = 0;
    const f = s.querySelector('[data-focus]');
    if (f) { f.focus(); if (f.select) f.select(); } else s.querySelector('.head .sq').focus();
  };
  const closeSheet = () => { if ($('#sheet').open) $('#sheet').close(); };
  $('#sheet').addEventListener('click', (e) => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) closeSheet(); } });
  if (window.visualViewport) {
    const lift = () => { const vv = window.visualViewport, kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop); $('#sheet').style.marginBottom = kb > 80 && innerWidth < 740 ? kb + 'px' : ''; $('#sheet').style.maxHeight = kb > 80 ? vv.height - 12 + 'px' : ''; };
    window.visualViewport.addEventListener('resize', lift);
    window.visualViewport.addEventListener('scroll', lift);
  }
  const money = (name, val, label, focus) => `<label class="field">${label}<span class="money"><input name="${name}" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" placeholder="0" value="${val}"${focus ? ' data-focus' : ''}><span>€</span></span></label>`;
  const bad = (form, name, msg) => { const i = form.elements[name]; i.focus(); toast(msg); return true; };

  const catSheet = (cat, t) => {
    const T = { dep: ['Nouvelle catégorie', 'Budget par mois', 'courses'], rec: ['Nouvelle recette', 'Montant prévu par mois', ''], epa: ["Nouveau compte d'épargne", 'Objectif par mois', ''] }[t];
    const icon = cat ? cat.icon : { dep: 'box', rec: 'coins', epa: 'wallet' }[t];
    sheet(cat ? 'Modifier' : T[0], `<form data-f="cat" data-id="${cat ? esc(cat.id) : ''}" data-t="${t}"><input type="hidden" name="icon" value="${icon}">
      <label class="field">Nom<input name="name" maxlength="40" autocomplete="off" value="${cat ? esc(cat.name) : ''}"${cat ? '' : ' data-focus'}></label>
      <div class="field"><span>Icône</span><div class="icons">${Object.keys(CAT_ICONS).filter((k) => k !== 'dots').map((k) => `<button type="button" data-a="icon" data-k="${k}" aria-pressed="${k === icon}" aria-label="Icône ${k}">${cico(k)}</button>`).join('')}</div></div>
      ${money('plan', cat ? C.amountInput(C.planOf(cat, thisMonth())) : '', T[1])}
      ${t === 'epa' ? `<div class="half">${money('start', cat && cat.start ? C.amountInput(cat.start) : '', 'Solde de départ')}${money('goal', cat && cat.goal ? C.amountInput(cat.goal) : '', 'Objectif total')}</div>` : ''}
      <button class="btn main">Enregistrer</button>${cat ? '<button type="button" class="btn danger" data-a="cat-off">Retirer cette catégorie</button><p class="small mute">Les opérations déjà saisies dans cette catégorie sont conservées.</p>' : ''}</form>`);
  };
  const recSheet = (r) => {
    const t = r ? r.t : 'dep';
    sheet(r ? 'Modifier la récurrente' : 'Nouvelle récurrente', `<form data-f="rec" data-id="${r ? esc(r.id) : ''}"><label class="field">Nom<input name="name" maxlength="60" autocomplete="off" placeholder="Loyer, abonnement mobile…" value="${r ? esc(r.name) : ''}"${r ? '' : ' data-focus'}></label>
      ${money('v', r ? C.amountInput(r.v) : '', 'Montant')}<div class="half"><label class="field">Catégorie<select name="cat">${catOptions(r ? r.cat : 'dep-abonnements')}</select></label><label class="field">Jour du mois<select name="day">${Array.from({ length: 31 }, (_, i) => i + 1).map((d) => `<option${d === (r ? r.day : 5) ? ' selected' : ''}>${d}</option>`).join('')}</select></label></div>
      <button class="btn main">Enregistrer</button>${r ? '<button type="button" class="btn danger" data-a="rec-del">Supprimer cette récurrente</button>' : ''}</form>`);
    return t;
  };

  // ---------- Fichiers ----------
  const deliver = async (name, data, type) => {
    const file = new File([data], name, { type });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
    }
    const a = document.createElement('a'), url = URL.createObjectURL(file);
    a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return true;
  };
  const backup = async () => {
    const at = Date.now();
    const ok = await deliver(FILE, JSON.stringify(D), 'application/json');
    if (ok) { L.saved = at; saveLocal(); }
    return ok;
  };
  const endPoint = () => { L.session = []; V.bank = ''; V.skipSave = false; V.ym = thisMonth(); store(); };
  const openFile = async (file) => {
    let res;
    try { res = C.merge(D, C.clean(JSON.parse(await file.text()))); } catch (e) {
      sheet("Ce fichier n'a pas pu être ouvert", `<p>${esc(e instanceof SyntaxError ? "Ce n'est pas une sauvegarde de Mon budget, ou le fichier est abîmé." : e.message)}</p><p class="small mute">Rien n'a changé sur ${here}. Le fichier attendu s'appelle « ${FILE} ».</p><button type="button" class="btn line" data-a="close">Fermer</button>`);
      return;
    }
    write(K.before, JSON.stringify({ D, L }));
    D = res.data;
    const i = res.info, any = i.added + i.updated + i.removed + i.settings;
    L.budgets = L.budgets || D.cats.some((c) => c.u > 0);
    if (i.ahead) { if (!unsaved()) L.changed = Date.now(); } else L.saved = Math.max(L.changed, Date.now());
    store(); render(true);
    const li = [[i.added, 'opération ajoutée', 'opérations ajoutées'], [i.updated, 'opération mise à jour', 'opérations mises à jour'], [i.removed, 'opération supprimée', 'opérations supprimées'], [i.settings, 'réglage mis à jour', 'réglages mis à jour']].filter((x) => x[0]).map(([n, a, b]) => `<li>${n} ${n > 1 ? b : a}</li>`).join('');
    sheet(any ? 'Fichier fusionné' : 'Déjà à jour', `${any ? `<ul style="margin:0;padding-left:20px;line-height:1.7">${li}</ul>` : `<p>Tout ce que contient ce fichier est déjà sur ${here}.</p>`}${i.ahead ? `<div class="info warn">${ui('warn', 22, 1.8)}<div>${C.cap(here)} contient des saisies plus récentes. Enregistre le fichier pour que ${other} les récupère.</div></div><button type="button" class="btn main" data-a="backup">${ui('up', 20)}Enregistrer le fichier</button>` : ''}${any ? '<button type="button" class="btn text" data-a="unmerge">Annuler cette fusion</button>' : ''}<button type="button" class="btn line" data-a="close">Fermer</button>`);
  };
  const openCsv = async (file) => {
    try {
      const buf = await file.arrayBuffer();
      let txt;
      try { txt = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { txt = new TextDecoder('windows-1252').decode(buf); }
      const r = C.readStatement(D, txt);
      if (!r.lines.length) throw new Error('Aucune opération lisible dans ce fichier.');
      r.lines.forEach((l) => { l.on = !l.dup; });
      V.imp = r;
      go('import');
    } catch (e) { sheet("Ce relevé n'a pas pu être lu", `<p>${esc(e.message)}</p><button type="button" class="btn line" data-a="close">Fermer</button>`); }
  };
  $('#file-json').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) openFile(f); });
  $('#file-csv').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) openCsv(f); });

  // ---------- Gestes ----------
  const editCat = (id, fn) => { D.cats = D.cats.map((c) => (c.id === id ? Object.assign({}, c, fn(c), { u: stamp() }) : c)); changed(); };
  // Tant qu'une catégorie n'a jamais été réglée, son montant d'exemple est remplacé partout, mois passés compris.
  const newPlan = (c, v) => (c.u === 0 ? [{ from: '2000-01', v }] : C.planOf(c, thisMonth()) === v ? c.plan : C.withPlan(c, thisMonth(), v));
  const ACT = {
    back: (d) => back(d.to), month: (d) => { V.ym = C.addMonths(V.ym, Number(d.n)); render(true); }, close: closeSheet,
    toast: () => { const f = undoFn; undoFn = null; $('#toast').classList.remove('on'); if (f) f(); },
    'start-off': () => { L.start = true; saveLocal(); render(true); }, 'all-cats': () => { V.allCats = !V.allCats; render(true); }, 'all-budgets': () => { V.allBudgets = !V.allBudgets; render(true); },
    'budgets-ok': () => { L.budgets = true; saveLocal(); render(true); },
    backup: async () => { const ok = await backup(); closeSheet(); render(true); toast(ok ? 'Fichier enregistré' : 'Sauvegarde annulée : le fichier n\'a pas changé'); },
    'p-key': (d) => press(d.k),
    'p-type': (d) => { if (P.t === d.t) return; P.t = d.t; P.cat = firstCat(d.t); P.neg = false; P.next = undefined; refresh('seg', 'amount', 'acts', 'chips', 'save'); },
    'p-date': (d) => { P.date = d.d; P.next = undefined; refresh('strip', 'acts'); },
    'p-cat': (d) => { P.cat = d.id; closeSheet(); refresh('chips', 'save'); },
    'p-more': () => sheet('Toutes les catégories', `<div class="chips">${P.order[P.t].map((c) => `<button type="button" data-a="p-cat" data-id="${esc(c.id)}" aria-pressed="${c.id === P.cat}">${cico(c.icon)}${chipName(c.name)}</button>`).join('')}</div>`),
    'p-neg': () => { P.neg = !P.neg; refresh('amount', 'acts'); }, 'p-next': () => { P.next = !pNext(); refresh('acts'); },
    'p-note': () => sheet('Note', `<form data-f="note"><label class="field">Précision facultative<input name="note" maxlength="80" autocomplete="off" enterkeyhint="done" value="${esc(P.note)}" data-focus></label><button class="btn main">Valider</button></form>`),
    'p-save': pSave,
    'p-undo': () => { const s = session(), l = s[s.length - 1]; if (!l) return; killOp(l.id); refresh('sess', 'wide'); toast(`${C.eur2(l.v)} · ${catName(l.cat)} annulé`, 'Remettre', () => { L.session.push(l.id); putOp(l); refresh('sess', 'wide'); }); },
    'p-del': () => { const o = killOp(P.edit); P = null; back('operations'); undoDelete(o); },
    'bank-set': () => { const b = C.parseAmount(V.bank); if (b === null) return; D.ref = Object.assign(C.alignRef(D, b, today()), { u: stamp() }); changed(); $('#bank-box').innerHTML = bankBox(); },
    'bank-add': (d) => { const g = Number(d.gap); openPoint(); P.a = C.amountInput(g); if (g > 0) { P.t = 'rec'; P.cat = firstCat('rec'); } go('point'); },
    'due-ok': (d) => confirmDue(d.id, d.m),
    'due-edit': (d) => { const r = D.recs.find((x) => x.id === d.id), day = d.m + '-' + String(Math.min(r.day, C.lastDay(d.m))).padStart(2, '0'); sheet(esc(r.name), `<form data-f="due" data-id="${esc(r.id)}" data-m="${d.m}">${money('v', C.amountInput(r.v), 'Montant cette fois', true)}<label class="field">Date<input type="date" name="date" value="${day}" max="${today()}"></label><button class="btn main">Confirmer</button><button type="button" class="btn line" data-a="due-skip">Pas ce mois-ci</button></form>`); },
    'due-skip': (d, el) => { const f = el.form.dataset, r = D.recs.find((x) => x.id === f.id); r.skip[f.m] = 1; r.u = stamp(); changed(); closeSheet(); render(true); toast(`${r.name} : pas en ${C.monthName(f.m)}`, 'Annuler', () => { delete r.skip[f.m]; r.u = stamp(); changed(); render(true); }); },
    finish: async () => { if (await backup()) { endPoint(); go('accueil'); toast('Point terminé, fichier enregistré'); } else { V.skipSave = true; render(true); toast("Sauvegarde annulée : le fichier n'a pas changé"); } },
    'finish-nosave': () => { endPoint(); go('accueil'); toast('Point terminé. Pense à sauvegarder le fichier.'); },
    op: (d) => { if (route()[0] !== 'operations') return; V.open = V.open === d.id ? '' : d.id; $('#ops').innerHTML = opsList(); const b = $(`.op[data-id="${CSS.escape(d.id)}"]`); if (b) b.focus({ preventScroll: true }); },
    'op-edit': (d) => { const o = D.ops.find((x) => x.id === d.id && !x.del); if (o) { openPoint(o); go('point'); } },
    'op-del': (d) => { const o = killOp(d.id); V.open = ''; render(true); undoDelete(o); },
    filter: (d) => { V.filter = d.f; V.open = ''; render(true); },
    'pick-month': () => { const ms = [...new Set(C.live(D).map((o) => o.bm).concat([thisMonth(), V.ym]))].sort().reverse(); sheet('Choisir un mois', `<div class="card list">${ms.map((m) => `<button type="button" class="row" data-a="set-month" data-m="${m}"${m === V.ym ? ' aria-current="true"' : ''}><span style="${m === V.ym ? 'font-weight:700' : ''}">${C.monthTitle(m)}</span><span>${C.monthOps(D, m).length}${m === V.ym ? ui('check', 18) : ''}</span></button>`).join('')}</div>`); },
    'set-month': (d) => { V.ym = d.m; V.open = ''; closeSheet(); render(); },
    'see-ops': (d) => { V.ym = d.m; V.filter = 'all'; V.q = ''; go('operations'); },
    plan: (d) => { const c = C.catById(D, d.id), t = { dep: 'Budget par mois', rec: 'Montant prévu par mois', epa: 'Objectif par mois' }[c.t]; sheet(esc(c.name), `<form data-f="plan" data-id="${esc(c.id)}">${money('v', C.amountInput(C.planOf(c, thisMonth())), t, true)}<button class="btn main">Enregistrer</button>${c.u === 0 ? '' : `<p class="small mute">S'applique à partir de ${C.monthName(thisMonth())}. Les mois passés ne changent pas.</p>`}</form>`); },
    'cat-edit': (d) => { const c = C.catById(D, d.id); catSheet(c, c.t); }, 'cat-new': (d) => catSheet(null, d.t),
    icon: (d, el) => { el.closest('form').elements.icon.value = d.k; el.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === el)); },
    'cat-off': (d, el) => { const c = C.catById(D, el.form.dataset.id); editCat(c.id, () => ({ off: true })); closeSheet(); render(true); toast(c.name + ' retirée', 'Annuler', () => { editCat(c.id, () => ({ off: undefined })); render(true); }); },
    paie: () => { D.paie = { on: !D.paie.on, day: D.paie.day, u: stamp() }; changed(); render(true); },
    'rec-new': () => recSheet(null), 'rec-edit': (d) => recSheet(D.recs.find((r) => r.id === d.id)),
    'rec-del': (d, el) => { const id = el.form.dataset.id, old = D.recs.find((r) => r.id === id); D.recs = D.recs.map((r) => (r.id === id ? { id, del: true, u: stamp() } : r)); changed(); closeSheet(); render(true); toast(old.name + ' supprimée', 'Annuler', () => { D.recs = D.recs.map((r) => (r.id === id ? Object.assign({}, old, { u: stamp() }) : r)); changed(); render(true); }); },
    'open-file': () => $('#file-json').click(), 'open-csv': () => $('#file-csv').click(),
    xlsx: async () => { if (!C.live(D).length) { toast('Aucune opération à exporter'); return; } if (await deliver(`Mon budget ${today()}.xlsx`, C.toXlsx(D), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')) toast('Fichier Excel créé'); },
    unmerge: () => { try { const b = JSON.parse(read(K.before)); D = C.clean(b.D); L = Object.assign(L, b.L); store(); } catch (e) { toast("L'état précédent n'a pas pu être retrouvé"); } closeSheet(); render(true); },
    'imp-ok': () => { const ls = V.imp.lines.filter((l) => l.on && l.cat); ls.forEach((l) => { const o = C.lineToOp(D, l); D.ops.push(Object.assign({ id: C.uid(), u: stamp() }, o)); }); changed(); V.imp = null; V.ym = C.monthOf(ls[0].date); V.filter = 'all'; V.q = ''; location.replace('#operations'); toast(ls.length === 1 ? '1 opération ajoutée' : ls.length + ' opérations ajoutées'); },
    wipe: () => sheet('Tout effacer ?', `<p>Les opérations et les réglages de ${here} seront effacés. ${unsaved() && C.live(D).length ? '<b>Certaines saisies ne sont pas dans ton fichier de sauvegarde.</b>' : 'Ton fichier de sauvegarde, lui, ne change pas.'}</p><button type="button" class="btn danger" data-a="wipe-yes">Tout effacer</button><button type="button" class="btn line" data-a="close">Annuler</button>`),
    'wipe-yes': () => { D = C.fresh(); L = { changed: 0, saved: 0, start: false, budgets: false, session: [] }; try { localStorage.removeItem(K.before); localStorage.removeItem(K.broken); } catch (e) { /* rien à retirer */ } store(); closeSheet(); go('accueil'); toast('Tout est effacé'); },
    reload: () => location.reload()
  };
  const undoDelete = (o) => toast('Opération supprimée', 'Annuler', () => { putOp(o); render(true); });
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]');
    if (el && !el.disabled && ACT[el.dataset.a]) ACT[el.dataset.a](el.dataset, el);
  });

  const FORM = {
    note: (f) => { P.note = f.elements.note.value.trim(); refresh('acts'); },
    plan: (f) => { const v = C.parseAmount(f.elements.v.value || '0'); if (v === null || v < 0) return bad(f, 'v', 'Montant illisible'); editCat(f.dataset.id, (c) => ({ plan: newPlan(c, v) })); L.budgets = true; saveLocal(); return render(true); },
    cat: (f) => {
      const x = f.elements, name = x.name.value.trim(), plan = C.parseAmount(x.plan.value || '0'), t = f.dataset.t;
      if (!name) return bad(f, 'name', 'Donne un nom');
      if (C.catsOf(D, t).some((c) => c.id !== f.dataset.id && C.fold(c.name) === C.fold(name))) return bad(f, 'name', 'Ce nom existe déjà');
      if (plan === null || plan < 0) return bad(f, 'plan', 'Montant illisible');
      const o = { name, icon: x.icon.value };
      if (t === 'epa') { o.start = C.parseAmount(x.start.value || '0'); o.goal = C.parseAmount(x.goal.value || '0'); if (o.start === null) return bad(f, 'start', 'Montant illisible'); if (o.goal === null || o.goal < 0) return bad(f, 'goal', 'Montant illisible'); }
      if (f.dataset.id) editCat(f.dataset.id, (c) => Object.assign(o, { plan: newPlan(c, plan) }));
      else { D.cats.push(Object.assign({ id: C.uid(), t, pos: Math.max(0, ...D.cats.map((c) => c.pos)) + 1, plan: [{ from: '2000-01', v: plan }], start: 0, goal: 0, u: stamp() }, o)); changed(); if (t === 'dep') V.allBudgets = true; }
      if (t === 'dep') { L.budgets = true; saveLocal(); }
      return render(true);
    },
    rec: (f) => {
      const x = f.elements, name = x.name.value.trim(), v = C.parseAmount(x.v.value), cat = C.catById(D, x.cat.value);
      if (!name) return bad(f, 'name', 'Donne un nom');
      if (!v || v < 0) return bad(f, 'v', 'Indique un montant');
      const old = D.recs.find((r) => r.id === f.dataset.id);
      const r = { id: old ? old.id : C.uid(), name, t: cat.t, cat: cat.id, v, day: Number(x.day.value), from: old ? old.from : thisMonth(), skip: old ? old.skip : {}, u: stamp() };
      D.recs = old ? D.recs.map((y) => (y.id === r.id ? r : y)) : D.recs.concat([r]);
      changed(); return render(true);
    },
    due: (f) => { const v = C.parseAmount(f.elements.v.value), d = f.elements.date.value; if (!v || v < 0) return bad(f, 'v', 'Indique un montant'); if (!C.isDate(d) || d > today()) return bad(f, 'date', 'Choisis une date passée'); return confirmDue(f.dataset.id, f.dataset.m, v, d); },
    solde: (f) => { const v = C.parseAmount(f.elements.v.value); if (v === null) return bad(f, 'v', 'Indique le solde de ta banque'); D.ref = Object.assign(C.alignRef(D, v, today()), { u: stamp() }); changed(); render(true); toast('Solde enregistré'); return false; }
  };
  document.addEventListener('submit', (e) => { const f = e.target; if (!FORM[f.dataset.f]) return; e.preventDefault(); if (FORM[f.dataset.f](f) !== true) closeSheet(); });
  const INPUT = {
    q: (el) => { V.q = el.value; V.open = ''; $('#ops').innerHTML = opsList(); },
    bank: (el) => { V.bank = el.value; $('#bank-box').innerHTML = bankBox(); },
    'p-cal': (el) => { if (!C.isDate(el.value) || el.value > today()) return; P.date = el.value; P.next = undefined; render(); },
    'paie-day': (el) => { D.paie = { on: true, day: Number(el.value), u: stamp() }; changed(); },
    'imp-on': (el) => { V.imp.lines[el.dataset.n].on = el.checked; $('#imp-btn').innerHTML = impBtn(); },
    'imp-cat': (el) => {
      const ls = V.imp.lines, l = ls[el.dataset.n];
      l.cat = el.value; el.classList.toggle('todo', !l.cat);
      // Un même libellé non classé prend la même catégorie, pour ne pas la choisir dix fois.
      if (l.cat && l.label) ls.forEach((x, i) => { if (!x.cat && C.fold(x.label) === C.fold(l.label)) { x.cat = l.cat; const s = $(`select[data-n="${i}"]`); s.value = l.cat; s.classList.remove('todo'); } });
      $('#imp-btn').innerHTML = impBtn();
    }
  };
  document.addEventListener('input', (e) => { const k = e.target.dataset.i; if ((k === 'q' || k === 'bank') && INPUT[k]) INPUT[k](e.target); });
  document.addEventListener('change', (e) => { const k = e.target.dataset.i; if (k && k !== 'q' && k !== 'bank' && INPUT[k]) INPUT[k](e.target); });
  document.addEventListener('keydown', (e) => {
    if (route()[0] !== 'point' || $('#sheet').open || e.metaKey || e.ctrlKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key === ',' || e.key === '.') press(',');
    else if (e.key === 'Backspace') { e.preventDefault(); press('del'); }
    else if (e.key === 'Enter' && !e.target.closest('button,a')) { e.preventDefault(); pSave(); }
  });

  // L'appli peut rester ouverte plusieurs jours : au retour, on repart sur la bonne date.
  let day = today();
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (day !== today()) { if (V.ym === C.monthOf(day)) V.ym = thisMonth(); day = today(); if (!$('#sheet').open) render(true); } if (reg) reg.update().catch(() => {}); });
  window.addEventListener('storage', (e) => { if (e.key === K.data) { D = loadData(); L = loadLocal(); if (P && P.edit) P = null; if (!$('#sheet').open) render(true); } });

  // ---------- Hors ligne et mises à jour ----------
  let reg = null;
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then((r) => { reg = r; }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) toast('Nouvelle version prête', 'Recharger', ACT.reload); });
  }

  wideMq.addEventListener('change', () => render(true));
  stack.push(location.hash);
  render();
  if (startMsg) toast(startMsg);
})();
