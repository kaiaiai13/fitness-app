/* FitPlan – Training & Mealprep. Alle Daten bleiben auf dem Gerät (IndexedDB). */
"use strict";
const VERSION = "1.7.0";

/* ---------- Speicher (IndexedDB, Fallback localStorage) ---------- */
const Store = {
  db: null,
  open() {
    return new Promise((res) => {
      try {
        const rq = indexedDB.open("fitplan", 1);
        rq.onupgradeneeded = () => rq.result.createObjectStore("kv");
        rq.onsuccess = () => { this.db = rq.result; res(); };
        rq.onerror = () => res();
      } catch (e) { res(); }
    });
  },
  all() {
    return new Promise((res) => {
      if (!this.db) {
        const out = {};
        for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("fp:")) try { out[k.slice(3)] = JSON.parse(localStorage.getItem(k)); } catch (e) {} }
        return res(out);
      }
      const out = {}, tx = this.db.transaction("kv"), st = tx.objectStore("kv");
      const rq = st.openCursor();
      rq.onsuccess = () => { const c = rq.result; if (c) { out[c.key] = c.value; c.continue(); } else res(out); };
      rq.onerror = () => res(out);
    });
  },
  set(k, v) {
    if (!this.db) { try { localStorage.setItem("fp:" + k, JSON.stringify(v)); } catch (e) { toast("Speichern fehlgeschlagen: Speicher voll?"); } return Promise.resolve(); }
    return new Promise((res) => { const tx = this.db.transaction("kv", "readwrite"); tx.objectStore("kv").put(v, k); tx.oncomplete = res; tx.onerror = () => { toast("Speichern fehlgeschlagen"); res(); }; });
  },
  clear() { if (!this.db) { Object.keys(localStorage).filter(k => k.startsWith("fp:")).forEach(k => localStorage.removeItem(k)); return Promise.resolve(); }
    return new Promise((res) => { const tx = this.db.transaction("kv", "readwrite"); tx.objectStore("kv").clear(); tx.oncomplete = res; }); }
};
const DEFAULTS = { customEx: {}, hiddenEx: [], customRecipes: {}, hiddenRecipes: [], customFoods: {}, logs: [], workouts: {}, lastPicks: {}, selection: {}, diary: {}, favs: {}, profile: {}, shop: {}, portions: {}, meta: {} };
const KEYS = Object.keys(DEFAULTS);
let S = JSON.parse(JSON.stringify(DEFAULTS));
function save(k) { return Store.set(k, S[k]); }

/* ---------- Hilfen ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const fmtDate = (s) => { const [y, m, d] = s.split("-"); return `${+d}.${+m}.${y.slice(2)}`; };
const num = (v) => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
const de = (n, d = 1) => (Math.round(n * 10 ** d) / 10 ** d).toLocaleString("de-DE");
function toast(t) { $$(".toast").forEach((x) => x.remove()); const el = document.createElement("div"); el.className = "toast"; el.textContent = t; document.body.appendChild(el); setTimeout(() => el.remove(), 2400); }
function sheet(html, onMount) {
  const m = document.createElement("div"); m.className = "modal"; m.innerHTML = `<div class="sheet">${html}</div>`;
  m.addEventListener("click", (e) => { if (e.target === m || e.target.closest("[data-close]")) m.remove(); });
  document.body.appendChild(m); if (onMount) onMount(m); return m;
}
function confirmBox(text, okLabel, onOk, danger) {
  sheet(`<p style="font-size:17px">${esc(text)}</p><div class="btns"><button class="btn ${danger ? "acc" : ""}" data-ok>${esc(okLabel)}</button><button class="btn sec" data-close>Abbrechen</button></div>`,
    (m) => $("[data-ok]", m).onclick = () => { m.remove(); onOk(); });
}

/* ---------- Übungen ---------- */
const CATS = { brust: "Brust – Drücken", brust2: "Brust – Ergänzung", schulter: "Schulter – Drücken", seite: "Schulter – Isolation", hinten: "Hintere Schulter", trizeps: "Trizeps",
  vertikal: "Rücken – Klimmzug/Latzug", horizontal: "Rücken – Rudern", rueckenunten: "Rücken – Kreuzheben/unterer Rücken", trapez: "Trapez/Nacken", bizeps: "Bizeps", knie: "Beine – Kniebeuge", huefte: "Beine – Hüfte/Po", einbeinig: "Beine – einbeinig",
  beiniso: "Beine – Maschine", waden: "Waden", bauch: "Bauch" };
function allEx() {
  const hidden = new Set(S.hiddenEx), map = {};
  for (const e of EXERCISES) if (!hidden.has(e.id)) map[e.id] = e;
  for (const id in S.customEx) if (!hidden.has(id)) map[id] = Object.assign({}, map[id] || {}, S.customEx[id]);
  return Object.values(map);
}
// Muskelgruppen für die Sortierung der Listen. Eigene Übungen ohne Angabe werden aus der Kategorie abgeleitet.
const MG_LABEL = Object.fromEntries(MUSCLE_GROUPS.flatMap((g) => g.subs));
const CAT_MG = { brust: "brust_m", brust2: "brust_m", schulter: "sch_v", seite: "sch_s", hinten: "sch_h", trizeps: "trizeps", vertikal: "lat", horizontal: "ruecken_o", rueckenunten: "ruecken_u", trapez: "trapez", bizeps: "bizeps", knie: "quad", huefte: "po", einbeinig: "einbeinig", beiniso: "quad", waden: "waden", bauch: "bauch_g" };
const mgOf = (e) => MG_LABEL[e.mg] ? e.mg : CAT_MG[(e.cats || [])[0]] || "core";
const byName = (a, b) => a.name.localeCompare(b.name, "de");
const searchText = (e) => [e.name, MG_LABEL[mgOf(e)].split(" – ")[0], e.muscle, e.equip].filter(Boolean).join(" ").toLowerCase();
// Gliedert Übungen in Bereich > Muskelgruppe > alphabetisch; leere Gruppen fallen weg.
function groupByMuscle(xs) {
  return MUSCLE_GROUPS.map((g) => ({ name: g.name, subs: g.subs.map(([k, label]) => ({ label, items: xs.filter((e) => mgOf(e) === k).sort(byName) })).filter((s) => s.items.length) })).filter((g) => g.subs.length);
}
function groupedHtml(xs, rowFn) {
  return groupByMuscle(xs).map((g) => `<section data-g="${esc(g.name)}"><h2>${esc(g.name)}</h2>${g.subs.map((s) => `<div data-sub>${s.label === g.name ? "" : `<h3 class="mg">${esc(s.label)}</h3>`}<div class="list">${s.items.map(rowFn).join("")}</div></div>`).join("")}</section>`).join("");
}
// Suche und Bereichsfilter: blendet Zeilen ohne Treffer und leere Überschriften aus, gibt die Trefferzahl zurück.
function filterGrouped(root, q, area) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
  $$("section[data-g]", root).forEach((sec) => {
    const inArea = !area || sec.dataset.g === area; let any = false;
    $$("[data-sub]", sec).forEach((sub) => { let hit = false;
      $$("[data-s]", sub).forEach((a) => { const ok = inArea && words.every((w) => a.dataset.s.includes(w)); a.hidden = !ok; if (ok) { hit = true; n++; } });
      sub.hidden = !hit; any = any || hit; });
    sec.hidden = !any; });
  return n;
}
const exById = (id) => allEx().find((e) => e.id === id) || EXERCISES.find((e) => e.id === id) || S.customEx[id];
const planById = (id) => PLANS.find((p) => p.id === id);
function figHtml(e) {
  if (!e) return "";
  if (e.photo) return `<img src="${esc(e.photo)}" alt="">`;
  return FIGS[e.fig] || `<div class="empty">Kein Bild</div>`;
}
function candidates(plan, slot, used) {
  return allEx().filter((e) => e.cats && e.cats.some((c) => slot.cats.includes(c)) && (e.eq === "beide" || e.eq === plan.eq) && !used.has(e.id));
}
// Standard-Auswahl = Trainingsplan aus den PDFs. Danach gilt immer die zuletzt gespeicherte Auswahl.
const DEFAULT_SEL = {
  push: ["bank_lh", "schraeg_kh", "schulter_kh", "seitheben", "trizeps_kabel", "ueberkopf_trizeps", "cable_crunch"],
  pull: ["klimmzug", "rudern_brust", "kabelrudern", "facepull", "curl", "hammercurl", "pallof"],
  beine: ["kniebeuge", "rdl", "beinpresse", "beinbeuger", "wadenheben", "beinheben"],
  gk: ["bss_kh", "hipthrust", "bank_kh", "latzug_eng", "rudern_einarm", "seitheben", "kabelcurl", "abwheel"],
  hotel: ["bss_kg", "huefte_einbein", "liegestuetz", "band_rudern", "band_latzug", "pike", "band_curl", "plank"],
};
function selectionOf(plan) {
  let sel = S.selection[plan.id];
  if (!sel) {
    const w = S.workouts[plan.id];
    sel = w && w.items && w.items.length ? plan.slots.map((s, i) => (w.items.find((x) => x.si === i) || {}).ex || DEFAULT_SEL[plan.id][i]) : DEFAULT_SEL[plan.id].slice();
    S.selection[plan.id] = sel; save("selection");
  }
  return sel;
}
function schemeOf(plan, si, e) { return (e && e.scheme) || plan.slots[si].scheme; }
function setsCount(sch) { const m = /^(\d+)/.exec(sch || ""); return m ? Math.min(+m[1], 8) : 3; }
function newItem(plan, si, exId) { const e = exById(exId); return { si, ex: exId, sets: Array.from({ length: setsCount(schemeOf(plan, si, e)) }, () => ({ kg: "", reps: "", done: false })) }; }
function startWorkout(plan) {
  const sel = selectionOf(plan);
  S.workouts[plan.id] = { date: today(), items: plan.slots.map((s, i) => sel[i] && exById(sel[i]) ? newItem(plan, i, sel[i]) : null).filter(Boolean) };
  save("workouts");
}
function entriesOf(plan, w) {
  const out = [];
  for (const it of w.items) {
    const sets = it.sets.filter((s) => s.done || s.reps).map((s) => ({ kg: num(s.kg) || 0, reps: num(s.reps) || 0 })).filter((s) => s.reps > 0);
    if (sets.length) out.push({ id: uid(), date: w.date, plan: plan.id, ex: it.ex, sets });
  }
  return out;
}
function stopTimer() { clearInterval(timerInt); const t = $(".timer"); if (t) t.remove(); }
function lastLog(exId) { for (let i = S.logs.length - 1; i >= 0; i--) if (S.logs[i].ex === exId) return S.logs[i]; return null; }
function logsOf(exId) { return S.logs.filter((l) => l.ex === exId); }
function setsText(l) {
  const kgs = [...new Set(l.sets.map((s) => s.kg))];
  if (kgs.length === 1) return `${kgs[0] ? de(kgs[0]) + " kg × " : ""}${l.sets.map((s) => s.reps).join(", ")}`;
  return l.sets.map((s) => `${s.kg ? de(s.kg) + "×" : ""}${s.reps}`).join(", ");
}
function progressHint(e, sch, l) {
  if (!l || !l.sets.length) return "";
  const m = /×\s*(\d+)\s*[–-]\s*(\d+)/.exec(sch || ""); if (!m || /\ds\b/.test(sch)) return "";
  const top = +m[2];
  if (l.sets.every((s) => s.reps >= top)) return `<div class="hint">Letztes Mal überall ${top} Wdh. geschafft: heute das Gewicht leicht erhöhen.</div>`;
  return "";
}

/* ---------- Rezepte & Nährwerte ---------- */
function allRecipes() {
  const hidden = new Set(S.hiddenRecipes), map = {};
  for (const r of RECIPES) if (!hidden.has(r.id)) map[r.id] = r;
  for (const id in S.customRecipes) if (!hidden.has(id)) map[id] = S.customRecipes[id];
  return Object.values(map);
}
const recipeById = (id) => allRecipes().find((r) => r.id === id);
const food = (k) => k && (S.customFoods[k] || FOODS[k]);
function findFood(name) {
  const n = (name || "").toLowerCase().trim(); if (!n) return null;
  const all = Object.assign({}, FOODS, S.customFoods);
  for (const k in all) if (all[k].n.toLowerCase() === n) return k;
  let best = null, bl = 0;
  for (const k in all) { const fn = all[k].n.toLowerCase(), first = fn.split(/[ (,]/)[0];
    if ((n.includes(first) && first.length > 3) || fn.includes(n)) { const l = first.length; if (l > bl) { bl = l; best = k; } } }
  return best;
}
const isFree = (name) => { const n = (name || "").toLowerCase(); return FREE_WORDS.some((w) => n.includes(w)); };
function grams(i) {
  const f = food(i.f); if (!f || !i.q) return null;
  if (i.u === "g" || i.u === "ml") return i.q;
  if (f.u && f.u[i.u]) return f.u[i.u] * i.q;
  const def = { EL: 12, TL: 5, Prise: 0.5 }; if (def[i.u]) return def[i.u] * i.q;
  return null;
}
function nutrition(r) {
  const t = { k: 0, p: 0, c: 0, f: 0, fi: 0 }, missing = [];
  for (const i of r.ing) {
    if (!i.f) { if (i.q && !isFree(i.n) && i.u !== "Bund" && i.u !== "") missing.push(i.n); continue; }
    const g = grams(i), f = food(i.f);
    if (g == null) { missing.push(i.n); continue; }
    for (const k in t) t[k] += (f[k] || 0) * g / 100;
  }
  const per = {}; for (const k in t) per[k] = t[k] / (r.portions || 1);
  if (r.manual && r.manual.k) return { per: Object.assign({ fi: 0 }, r.manual), missing: [], manual: true };
  return { per, missing };
}
const PLURAL = { Dose: "Dosen", Pck: "Pck", Zehe: "Zehen", Stange: "Stangen", Scheibe: "Scheiben", Becher: "Becher", Stk: "Stk", Bund: "Bund" };
function fmtQty(q, u) {
  if (!q) return "";
  if (u === "g" || u === "ml") {
    if (q >= 1000) return de(q / 1000, 2) + (u === "g" ? " kg" : " l");
    const r = q >= 100 ? Math.round(q / 10) * 10 : Math.round(q / 5) * 5 || Math.round(q);
    return r + " " + u;
  }
  if (u === "Dose" || u === "Pck" || u === "Becher") { const c = Math.ceil(q - 0.15); const exact = Math.abs(c - q) > 0.05 ? ` <span class="small">(${de(q)})</span>` : ""; return `${Math.max(c, 1)} ${c === 1 ? u : PLURAL[u]}${exact}`; }
  const h = Math.max(0.5, Math.round(q * 2) / 2);
  return de(h) + (u ? " " + (h > 1 ? PLURAL[u] || u : u) : "");
}

/* ---------- Router ---------- */
let curTab = "training";
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || "training";
  const [view, arg] = h.split(/:(.*)/s);
  const tabOf = { training: "training", plan: "training", bib: "training", ex: "training", exedit: "training", rezepte: "rezepte", r: "rezepte", redit: "rezepte", verlauf: "verlauf", mehr: "mehr", tagebuch: "tagebuch", ziele: "tagebuch" };
  curTab = tabOf[view] || "training";
  $$("nav.tabs a").forEach((a) => a.classList.toggle("on", a.dataset.tab === curTab));
  const fn = { training: vTraining, plan: vPlan, bib: vBib, ex: vEx, exedit: vExEdit, rezepte: vRecipes, r: vRecipe, redit: vRecipeEdit, verlauf: vHistory, mehr: vMore, tagebuch: vDiary, ziele: vGoals }[view] || vTraining;
  $$(".modal").forEach((m) => m.remove());
  const app = $("#app"); app.innerHTML = ""; fn(app, arg); window.scrollTo(0, 0);
}
const go = (h) => { if (location.hash === "#" + h) route(); else location.hash = h; };

function backupBanner() {
  const lb = S.meta.lastBackup, n = S.logs.length + Object.keys(S.customEx).length + Object.keys(S.customRecipes).length;
  if (!n) return "";
  const days = lb ? Math.floor((Date.now() - lb) / 864e5) : null;
  if (days !== null && days < 14) return "";
  return `<a href="#mehr" class="hint" style="display:block;text-decoration:none">${days === null ? "Noch kein Backup gemacht." : `Letztes Backup vor ${days} Tagen.`} Tippe hier, um deine Daten zu sichern.</a>`;
}

/* ---------- Ansicht: Training ---------- */
function vTraining(app) {
  const w = S.workouts;
  app.innerHTML = `<h1>Training</h1><p class="sub">Wähle deinen Plan. Deine Übungsauswahl bleibt gleich, bis du sie änderst.</p>${backupBanner()}
  <div class="plans">${PLANS.map((p) => { const cur = w[p.id] && !w[p.id].done ? `Läuft seit ${fmtDate(w[p.id].date)}` : "Training starten";
    return `<a class="plan" href="#plan:${p.id}"><b>${esc(p.name)}</b><span class="sub">${esc(p.sub)}</span><span class="tag">${cur}</span></a>`; }).join("")}</div>
  <h2>Übungen</h2><div class="list"><a class="row chev" href="#bib:alle"><span class="grow"><b>Alle Übungen nach Muskelgruppe</b></span><span class="small">${allEx().length}</span></a>${PLANS.map((p) => `<a class="row chev" href="#bib:${p.id}"><span class="grow">Alle ${esc(p.name)}-Übungen</span><span class="small">${planPool(p).length}</span></a>`).join("")}</div>
  <div class="btns"><button class="btn" id="geraet">📷 Gerät fotografieren</button><a class="btn sec" href="#exedit:neu" style="text-decoration:none">+ Eigene Übung</a></div>`;
  $("#geraet", app).onclick = geraetFoto;
}
function planPool(p) { const cats = new Set(p.slots.flatMap((s) => s.cats)); return allEx().filter((e) => e.cats && e.cats.some((c) => cats.has(c)) && (e.eq === "beide" || e.eq === p.eq)); }

let timerInt = null;
function startTimer(sec) {
  clearInterval(timerInt); $(".timer") && $(".timer").remove();
  const el = document.createElement("div"); el.className = "timer"; document.body.appendChild(el);
  let end = Date.now() + sec * 1000;
  const tick = () => { const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    el.innerHTML = `Pause ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} <button data-p>+30 s</button><button data-x>✕</button>`;
    $("[data-p]", el).onclick = () => { end += 30000; tick(); }; $("[data-x]", el).onclick = () => { clearInterval(timerInt); el.remove(); };
    if (!left) { clearInterval(timerInt); try { navigator.vibrate && navigator.vibrate(300); } catch (e) {} el.innerHTML = "Pause vorbei. Weiter geht's!"; setTimeout(() => el.remove(), 2500); } };
  tick(); timerInt = setInterval(tick, 1000);
}

function vPlan(app, pid) {
  const plan = planById(pid); if (!plan) return vTraining(app);
  let w = S.workouts[pid];
  if (w && !w.done && w.date !== today()) { const old = entriesOf(plan, w); if (old.length) { S.logs.push(...old); save("logs"); toast(`Training vom ${fmtDate(w.date)} automatisch gespeichert`); } w.done = true; }
  if (!w || w.done) { startWorkout(plan); w = S.workouts[pid]; }
  const doneSets = w.items.reduce((a, it) => a + it.sets.filter((s) => s.done).length, 0);
  app.innerHTML = `<a class="back" href="#training">‹ Training</a><h1>${esc(plan.name)}</h1><p class="sub">${esc(plan.sub)} · ${fmtDate(w.date)}</p>
   <div class="btns"><a class="btn sec small" href="#bib:${pid}" style="text-decoration:none">Alle Übungen</a></div>
   <div id="items"></div>
   <button class="btn acc wide" id="finish" style="margin-top:12px">Training abschließen${doneSets ? ` (${doneSets} Sätze)` : ""}</button>
   <p class="small" style="text-align:center">Gewichte werden sofort gespeichert. Abschließen übernimmt sie in den Verlauf.</p>`;
  const box = $("#items", app);
  w.items.forEach((it, idx) => box.appendChild(itemCard(plan, w, it, idx)));
  $("#finish", app).onclick = () => finishWorkout(plan, w);
}
function itemCard(plan, w, it, idx) {
  const e = exById(it.ex), sch = schemeOf(plan, it.si, e), l = lastLog(it.ex);
  const c = document.createElement("div"); c.className = "card";
  const allDone = it.sets.length && it.sets.every((s) => s.done);
  if (allDone) c.classList.add("done-card");
  const ph = (i, k) => { const s = l && l.sets[Math.min(i, l.sets.length - 1)]; return s ? s[k] : ""; };
  c.innerHTML = `<div class="exhead"><span class="num">${idx + 1}</span><h3 class="grow">${esc(e ? e.name : "Übung gelöscht")}</h3></div>
   <div class="scheme">${esc(sch)}</div>${muscleLine(e)}
   <div class="fig">${figHtml(e)}</div>
   ${l ? `<div class="lastbox"><span class="small">Letztes Mal · ${fmtDate(l.date)}</span><b>${esc(setsText(l))}</b></div>` : `<div class="last">Noch keine Einträge für diese Übung.</div>`}
   ${progressHint(e, sch, l)}
   ${e && e.tips && e.tips.length ? `<details><summary>So geht's</summary><ul>${e.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></details>` : ""}
   <div class="sets"><span class="h">Satz</span><span class="h">kg</span><span class="h">Wdh.</span><span></span><span></span>
   ${it.sets.map((s, i) => `<span class="n">${i + 1}</span><input inputmode="decimal" data-i="${i}" data-k="kg" value="${esc(s.kg)}" placeholder="${esc(ph(i, "kg"))}"><input inputmode="numeric" data-i="${i}" data-k="reps" value="${esc(s.reps)}" placeholder="${esc(ph(i, "reps"))}"><button class="chk ${s.done ? "on" : ""}" data-done="${i}" aria-label="Satz erledigt">✓</button>${it.sets.length > 1 ? `<button class="delset" data-del="${i}" aria-label="Satz ${i + 1} löschen">✕</button>` : "<span></span>"}`).join("")}</div>
   <div class="btns"><button class="btn sec small" data-a="add">+ Satz</button><button class="btn sec small" data-a="pick">Übung ändern</button><a class="btn sec small" href="#ex:${esc(it.ex)}" style="text-decoration:none">Verlauf</a></div>`;
  $$("input", c).forEach((inp) => inp.addEventListener("change", () => { it.sets[+inp.dataset.i][inp.dataset.k] = inp.value.trim(); save("workouts"); }));
  $$("[data-done]", c).forEach((b) => b.onclick = () => {
    const i = +b.dataset.done, s = it.sets[i];
    // leere Felder mit den Werten vom letzten Mal (Platzhalter) füllen
    if (!s.done) { const row = $$(`input[data-i="${i}"]`, c); row.forEach((inp) => { if (!inp.value && inp.placeholder) { inp.value = inp.placeholder; s[inp.dataset.k] = inp.placeholder; } }); }
    s.done = !s.done; b.classList.toggle("on", s.done); save("workouts");
    if (s.done) startTimer(/^4/.test(sch) ? 150 : /1[25]|20/.test(sch) ? 75 : 120);
  });
  $$("[data-del]", c).forEach((b) => b.onclick = () => {
    const i = +b.dataset.del, s = it.sets[i];
    const del = () => { it.sets.splice(i, 1); save("workouts"); c.replaceWith(itemCard(plan, w, it, idx)); };
    // nur nachfragen, wenn im Satz schon Wiederholungen stehen oder er abgehakt ist
    if (s.done || s.reps) confirmBox(`Satz ${i + 1} mit deinen Eingaben löschen?`, "Löschen", del, true); else del();
  });
  $("[data-a=add]", c).onclick = () => { const p = it.sets[it.sets.length - 1] || {}; it.sets.push({ kg: p.kg || "", reps: "", done: false }); save("workouts"); c.replaceWith(itemCard(plan, w, it, idx)); };
  $("[data-a=pick]", c).onclick = () => {
    const used = new Set(w.items.map((x) => x.ex)); used.delete(it.ex);
    const fit = candidates(plan, plan.slots[it.si], used), fitIds = new Set(fit.map((x) => x.id));
    const rest = allEx().filter((x) => !fitIds.has(x.id) && !used.has(x.id) && (x.eq === "beide" || x.eq === plan.eq));
    const rowsOf = (xs) => groupedHtml(xs, (x) => { const l = lastLog(x.id); return `<a class="row" data-id="${esc(x.id)}" data-s="${esc(searchText(x))}"><span class="thumb">${figHtml(x)}</span><span class="grow">${esc(x.name)}${x.id === it.ex ? " ✓" : ""}${l ? `<br><span class="small">Zuletzt: ${esc(setsText(l))}</span>` : ""}</span></a>`; });
    sheet(`<h2 style="margin-top:0">Übung ändern</h2><p class="small">Deine Wahl wird gespeichert und bleibt, bis du sie wieder änderst.</p><input type="search" id="exq" placeholder="Übung suchen" style="margin-bottom:8px"><h3>Passt an diese Stelle</h3><div class="picker" id="fit">${rowsOf(fit)}</div>
      <details><summary>Alle anderen Übungen</summary><div class="picker">${rowsOf(rest)}</div></details><button class="btn sec wide" data-close style="margin-top:10px">Abbrechen</button>`,
      (m) => { $("#exq", m).oninput = (ev) => { const q = ev.target.value; filterGrouped(m, q); if (q) $("details", m).open = true; };
        $$("[data-id]", m).forEach((a) => a.onclick = () => {
        const sel = selectionOf(plan); sel[it.si] = a.dataset.id; save("selection");
        Object.assign(it, newItem(plan, it.si, a.dataset.id)); save("workouts"); m.remove(); c.replaceWith(itemCard(plan, w, it, idx)); toast("Auswahl gespeichert"); }); });
  };
  return c;
}
function finishWorkout(plan, w) {
  const entries = entriesOf(plan, w);
  const doIt = () => {
    S.logs.push(...entries); stopTimer();
    w.done = true; Promise.all([save("logs"), save("workouts")]).then(() => { toast(`Gespeichert: ${entries.length} Übungen`); go("verlauf"); });
  };
  if (!entries.length) return confirmBox("Du hast noch keine Wiederholungen eingetragen. Trotzdem abschließen?", "Abschließen", doIt);
  doIt();
}

/* ---------- Übungsbibliothek ---------- */
const bibState = { pid: null, q: "", area: "" };
function vBib(app, pid) {
  const plan = planById(pid); if (!plan && pid !== "alle") return vTraining(app);
  if (bibState.pid !== pid) Object.assign(bibState, { pid, q: "", area: "" });
  const pool = plan ? planPool(plan) : allEx(), areas = groupByMuscle(pool).map((g) => g.name);
  if (!areas.includes(bibState.area)) bibState.area = "";
  const row = (e) => `<a class="row chev" href="#ex:${esc(e.id)}" data-s="${esc(searchText(e))}"><span class="thumb">${figHtml(e)}</span><span class="grow">${esc(e.name)}${e.fav ? " ★" : ""}${e.muscle ? `<br><span class="small">${esc(e.muscle)}</span>` : ""}${S.customEx[e.id] && !EXERCISES.find((b) => b.id === e.id) ? ' <span class="pill">eigene</span>' : ""}</span></a>`;
  app.innerHTML = `<a class="back" href="${plan ? `#plan:${pid}` : "#training"}">‹ ${plan ? esc(plan.name) : "Training"}</a><h1>${plan ? `${esc(plan.name)}-Übungen` : "Alle Übungen"}</h1><p class="sub"><span id="bibn"></span> Übungen, nach Muskelgruppe sortiert. ${plan ? "Im Training tauschst du eine Übung über „Übung ändern“ aus." : ""}</p>
  <input type="search" id="bibq" placeholder="Übung, Muskel oder Gerät suchen" aria-label="Übungen durchsuchen" value="${esc(bibState.q)}">
  <div class="chips">${["", ...areas].map((a) => `<button data-area="${esc(a)}">${esc(a || "Alle")}</button>`).join("")}</div>
  ${groupedHtml(pool, row)}<p class="empty" id="bib0" hidden>Keine Übung gefunden.</p>
  <div class="btns"><button class="btn wide" id="geraet">📷 Gerät fotografieren</button><a class="btn sec wide" href="#exedit:neu" style="text-decoration:none;text-align:center">+ Eigene Übung hinzufügen</a></div>`;
  $("#geraet", app).onclick = geraetFoto;
  const apply = () => { const n = filterGrouped(app, bibState.q, bibState.area); $("#bibn", app).textContent = n; $("#bib0", app).hidden = n > 0;
    $$("[data-area]", app).forEach((b) => { const on = b.dataset.area === bibState.area; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); };
  $("#bibq", app).oninput = (ev) => { bibState.q = ev.target.value; apply(); };
  $$("[data-area]", app).forEach((b) => b.onclick = () => { bibState.area = b.dataset.area; apply(); });
  apply();
}
function vEx(app, id) {
  const e = exById(id); if (!e) return vTraining(app);
  const logs = logsOf(id).slice().reverse();
  const pts = logsOf(id).map((l) => ({ d: l.date, v: Math.max(...l.sets.map((s) => s.kg ? s.kg * (1 + s.reps / 30) : s.reps)) }));
  app.innerHTML = `<a class="back" href="javascript:history.back()">‹ Zurück</a><h1>${esc(e.name)}</h1>
  <p><span class="pill">${esc(MG_LABEL[mgOf(e)])}</span><span class="pill">${e.eq === "hotel" ? "Hotel" : e.eq === "beide" ? "Studio & Hotel" : "Studio"}</span></p>
  ${muscleLine(e)}<div class="fig">${figHtml(e)}</div>
  ${e.shot && !e.photo ? `<details><summary>Mein Foto vom Gerät</summary><div class="fig"><img src="${esc(e.shot)}" alt="Foto vom Gerät"></div></details>` : ""}
  ${e.tips && e.tips.length ? `<ul>${e.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
  <div class="btns"><button class="btn sec small" id="fav">${e.fav ? "★ Favorit" : "☆ Als Favorit"}</button><a class="btn sec small" href="#exedit:${esc(id)}" style="text-decoration:none">Bearbeiten</a></div>
  <h2>Verlauf</h2>
  ${pts.length > 1 ? `<div class="card chart">${chart(pts)}<p class="small">Geschätzte Maximalkraft (kg) aus deinem besten Satz pro Training.</p></div>` : ""}
  ${logs.length ? `<div class="card"><table class="hist">${logs.map((l) => `<tr><td>${fmtDate(l.date)}</td><td>${esc(setsText(l))}</td></tr>`).join("")}</table></div>` : `<p class="empty">Noch keine Einträge.</p>`}`;
  $("#fav", app).onclick = () => { S.customEx[id] = Object.assign({}, S.customEx[id] || {}, { fav: !e.fav }); save("customEx").then(route); };
}
function chart(pts) {
  const W = 320, H = 140, P = 24, vs = pts.map((p) => p.v), mn = Math.min(...vs), mx = Math.max(...vs), rg = mx - mn || 1;
  const xy = pts.map((p, i) => [P + i * (W - 2 * P) / (pts.length - 1), H - P - (p.v - mn) / rg * (H - 2 * P)]);
  return `<svg viewBox="0 0 ${W} ${H}"><polyline points="${xy.map((p) => p.join(",")).join(" ")}" fill="none" stroke="#e07b24" stroke-width="3" stroke-linejoin="round"/>${xy.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#e07b24"/>`).join("")}
  <text x="${P}" y="14" font-size="12" fill="currentColor">${de(mx)}</text><text x="${P}" y="${H - 6}" font-size="12" fill="currentColor">${de(mn)}</text><text x="${W - P}" y="${H - 6}" font-size="12" text-anchor="end" fill="currentColor">${fmtDate(pts[pts.length - 1].d)}</text></svg>`;
}
function resizeImage(file) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const m = 640, s = Math.min(1, m / Math.max(img.width, img.height)); const cv = document.createElement("canvas");
      cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url); res(cv.toDataURL("image/jpeg", 0.75)); };
    img.onerror = rej; img.src = url;
  });
}
function vExEdit(app, id) {
  const draft = exDraft; exDraft = null; // Vorschlag aus der Foto-Erkennung
  const isNew = id === "neu", base = isNew ? draft || { name: "", cats: [], eq: "gym", tips: [], fig: "", scheme: "" } : exById(id);
  if (!base) return vTraining(app);
  const d = JSON.parse(JSON.stringify(base));
  const builtin = !isNew && EXERCISES.some((e) => e.id === id);
  const figKeys = Object.keys(FIGS);
  app.innerHTML = `<a class="back" href="javascript:history.back()">‹ Zurück</a><h1>${isNew ? "Neue Übung" : "Übung bearbeiten"}</h1>
  <label class="f">Name</label><input id="n" value="${esc(d.name)}" placeholder="z. B. Hackenschmidt-Kniebeuge">
  <label class="f">Wofür? (bestimmt, in welchen Plänen sie vorkommt)</label><div class="checks">${Object.entries(CATS).map(([k, v]) => `<label><input type="checkbox" value="${k}" ${d.cats.includes(k) ? "checked" : ""}>${esc(v)}</label>`).join("")}</div>
  <label class="f">Muskelgruppe (bestimmt, wo sie in der Liste steht)</label><select id="mg"><option value="">Automatisch</option>${MUSCLE_GROUPS.map((g) => `<optgroup label="${esc(g.name)}">${g.subs.map(([k, v]) => `<option value="${k}" ${d.mg === k ? "selected" : ""}>${esc(v)}</option>`).join("")}</optgroup>`).join("")}</select>
  <label class="f">Wo?</label><div class="seg" id="eq">${[["gym", "Studio"], ["hotel", "Hotel"], ["beide", "Beides"]].map(([k, v]) => `<button data-v="${k}" class="${d.eq === k ? "on" : ""}">${v}</button>`).join("")}</div>
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><div><label class="f">Hauptmuskel</label><input id="mus" value="${esc(d.muscle || "")}" placeholder="z. B. Brust"></div><div><label class="f">Equipment</label><input id="equ" value="${esc(d.equip || "")}" placeholder="z. B. Kurzhanteln"></div></div>
  <label class="f">Hilfsmuskeln (optional)</label><input id="hlp" value="${esc(d.help || "")}">
  <label class="f">Sätze × Wiederholungen (optional, sonst vom Plan)</label><input id="sch" value="${esc(d.scheme || "")}" placeholder="z. B. 3 × 10–12">
  <label class="f">Tipps zur Ausführung (eine Zeile pro Tipp)</label><textarea id="tips">${esc((d.tips || []).join("\n"))}</textarea>
  <label class="f">Bild</label><div class="fig" id="prev">${figHtml(d)}</div>
  <div class="btns"><label class="btn sec small" style="display:inline-flex;align-items:center">Foto wählen<input type="file" accept="image/*" id="photo" hidden></label>
  <select id="fig" style="width:auto;flex:1"><option value="">Zeichnung wählen …</option>${figKeys.map((k) => `<option value="${k}" ${d.fig === k && !d.photo ? "selected" : ""}>${esc(figName(k))}</option>`).join("")}</select></div>
  <div class="btns" style="margin-top:20px"><button class="btn wide" id="save">Speichern</button></div>
  ${!isNew ? `<div class="btns"><button class="btn danger wide" id="del">${builtin ? "Übung ausblenden" : "Übung löschen"}</button></div>` : ""}`;
  $$("#eq button", app).forEach((b) => b.onclick = () => { d.eq = b.dataset.v; $$("#eq button", app).forEach((x) => x.classList.toggle("on", x === b)); });
  $("#fig", app).onchange = (ev) => { d.fig = ev.target.value; delete d.photo; $("#prev", app).innerHTML = figHtml(d); };
  $("#photo", app).onchange = async (ev) => { const f = ev.target.files[0]; if (!f) return; try { d.photo = await resizeImage(f); $("#prev", app).innerHTML = figHtml(d); } catch (e) { toast("Bild konnte nicht gelesen werden"); } };
  $("#save", app).onclick = () => {
    d.name = $("#n", app).value.trim(); d.cats = $$(".checks input:checked", app).map((x) => x.value);
    d.scheme = $("#sch", app).value.trim() || null; d.muscle = $("#mus", app).value.trim() || null; d.equip = $("#equ", app).value.trim() || null; d.help = $("#hlp", app).value.trim() || null; d.tips = $("#tips", app).value.split("\n").map((t) => t.trim()).filter(Boolean);
    d.mg = $("#mg", app).value || null;
    if (!d.name) return toast("Bitte einen Namen eingeben");
    if (!d.cats.length) return toast("Bitte mindestens eine Kategorie wählen");
    const nid = isNew ? "c_" + uid() : id; d.id = nid;
    S.customEx[nid] = d; save("customEx").then(() => { toast("Gespeichert"); go("ex:" + nid); });
  };
  if ($("#del", app)) $("#del", app).onclick = () => confirmBox(builtin ? "Übung ausblenden? Sie wird dann nicht mehr ausgewählt. Dein Verlauf bleibt erhalten." : "Übung löschen? Dein Verlauf bleibt erhalten.", builtin ? "Ausblenden" : "Löschen", () => {
    if (builtin) { S.hiddenEx.push(id); save("hiddenEx"); } else { delete S.customEx[id]; save("customEx"); } go("training"); }, true);
}
function muscleLine(e) {
  if (!e || !(e.muscle || e.equip)) return "";
  return `<div class="muscle">${e.muscle ? `<b>${esc(e.muscle)}</b>` : ""}${e.help ? ` · ${esc(e.help)}` : ""}${e.equip ? `<br><span>${esc(e.equip)}</span>` : ""}</div>`;
}
function figName(k) { const e = EXERCISES.find((x) => x.fig === k); return e ? e.name : k; }

/* ---------- Verlauf ---------- */
function vHistory(app) {
  const byDate = {};
  for (const l of S.logs) (byDate[l.date + "|" + l.plan] = byDate[l.date + "|" + l.plan] || []).push(l);
  const keys = Object.keys(byDate).sort().reverse();
  app.innerHTML = `<h1>Verlauf</h1><p class="sub">${S.logs.length ? `${keys.length} Trainings gespeichert.` : ""}</p>${backupBanner()}
  ${keys.length ? keys.map((k) => { const [d, p] = k.split("|"), pl = planById(p);
    return `<div class="card"><h3>${esc(pl ? pl.name : p)} · ${fmtDate(d)}</h3><table class="hist">${byDate[k].map((l) => `<tr><td><a href="#ex:${esc(l.ex)}" style="color:inherit">${esc((exById(l.ex) || { name: l.ex }).name)}</a></td><td>${esc(setsText(l))}</td></tr>`).join("")}</table></div>`; }).join("")
    : `<p class="empty">Hier erscheinen deine Trainings, sobald du eins abgeschlossen hast.</p>`}`;
}

/* ---------- Rezepte ---------- */
let rq = "";
function vRecipes(app) {
  app.innerHTML = `<h1>Rezepte</h1><p class="sub">Gericht antippen, Portionen eingeben, Einkaufsliste erscheint.</p>
  <input class="search" id="q" type="search" placeholder="Suchen (z. B. Hähnchen, Bowl, vegetarisch)" value="${esc(rq)}">
  <div id="rl"></div><div class="btns"><a class="btn wide" href="#redit:neu" style="text-decoration:none;text-align:center">+ Eigenes Rezept</a></div>`;
  const draw = () => {
    const q = rq.toLowerCase();
    const list = allRecipes().filter((r) => !q || (r.name + " " + (r.tags || []).join(" ") + " " + r.ing.map((i) => i.n).join(" ")).toLowerCase().includes(q));
    $("#rl", app).innerHTML = list.length ? `<div class="list">${list.map((r) => { const n = nutrition(r).per;
      return `<a class="row chev" href="#r:${esc(r.id)}"><span class="grow"><b>${esc(r.name)}</b><br><span class="small">${Math.round(n.k)} kcal · ${Math.round(n.p)} g Eiweiß pro Portion${r.eat ? " · " + esc(r.eat) : ""}</span></span></a>`; }).join("")}</div>` : `<p class="empty">Nichts gefunden.</p>`;
  };
  $("#q", app).oninput = (e) => { rq = e.target.value; draw(); };
  draw();
}
function vRecipe(app, id) {
  const r = recipeById(id); if (!r) return vRecipes(app);
  let n = S.portions[id] || r.portions || 5;
  const builtin = RECIPES.some((x) => x.id === id);
  app.innerHTML = `<a class="back" href="#rezepte">‹ Rezepte</a><h1>${esc(r.name)}</h1>
  <p class="sub">${[r.eat, r.time ? `ca. ${r.time} Minuten` : ""].filter(Boolean).map(esc).join(" · ")}</p>
  <div class="card"><label class="f" style="margin-top:0">Wie viele Portionen?</label><div class="stepper"><button id="minus" aria-label="weniger">−</button><input id="por" inputmode="numeric" value="${n}"><button id="plus" aria-label="mehr">+</button></div></div>
  <div class="card" id="nut"></div>
  <h2>Einkaufsliste</h2><div class="card shop" id="shop"></div>
  <div class="btns"><button class="btn sec small" id="copy">Liste kopieren</button>${navigator.share ? '<button class="btn sec small" id="share">Teilen (z. B. an Erinnerungen)</button>' : ""}<button class="btn sec small" id="reset">Haken entfernen</button></div>
  <h2>Zubereitung</h2><p class="small" id="stepnote"></p><ol class="steps">${(r.steps || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
  <div class="btns"><button class="btn sec" id="rfav"></button><a class="btn sec" href="#redit:${esc(id)}" style="text-decoration:none">Bearbeiten</a><button class="btn sec" id="dup">Als Vorlage kopieren</button><button class="btn danger" id="del">${builtin ? "Ausblenden" : "Löschen"}</button></div>`;
  const chk = S.shop[id] || (S.shop[id] = {});
  const draw = () => {
    const f = n / (r.portions || 1), nu = nutrition(r), p = nu.per;
    const kc = p.p * 4 + p.c * 4 + p.f * 9 || 1;
    $("#nut", app).innerHTML = `<div style="display:flex;justify-content:space-between;align-items:end;gap:8px"><div><div class="small">pro Portion</div><div class="kcal">${Math.round(p.k)} <span style="font-size:18px">kcal</span></div></div><div class="small" style="text-align:right">alle ${n} Portionen<br><b>${Math.round(p.k * n)} kcal · ${Math.round(p.p * n)} g Eiweiß</b></div></div>
     <div class="bar"><span style="width:${p.p * 4 / kc * 100}%;background:var(--prot)"></span><span style="width:${p.c * 4 / kc * 100}%;background:var(--carb)"></span><span style="width:${p.f * 9 / kc * 100}%;background:var(--fat)"></span></div>
     <div class="nutri"><div><b style="color:var(--prot)">${Math.round(p.p)} g</b><span>Eiweiß</span></div><div><b style="color:var(--carb)">${Math.round(p.c)} g</b><span>Kohlenhydr.</span></div><div><b style="color:var(--fat)">${Math.round(p.f)} g</b><span>Fett</span></div><div><b>${Math.round(p.fi)} g</b><span>Ballaststoffe</span></div></div>
     <p class="small">${nu.manual ? "Von dir eingetragene Werte." : "Berechnet aus den Zutaten, gerundete Durchschnittswerte."}${nu.missing.length ? ` Ohne Nährwerte: ${esc(nu.missing.join(", "))}.` : ""}</p>`;
    const main = r.ing.filter((i) => !i.v), pantry = r.ing.filter((i) => i.v);
    const row = (i, k) => `<label><input type="checkbox" data-k="${k}" ${chk[k] ? "checked" : ""}><span class="${chk[k] ? "got" : ""}"><span class="q">${fmtQty(i.q * f, i.u)}</span> ${esc(i.n)}${i.note ? `<br><span class="small">${esc(i.note)}</span>` : ""}</span></label>`;
    $("#shop", app).innerHTML = main.map((i, k) => row(i, "m" + k)).join("") + (pantry.length ? `<div class="small" style="margin-top:12px;font-weight:700">Vorrat (meist zu Hause)</div>` + pantry.map((i, k) => row(i, "v" + k)).join("") : "");
    $$("#shop input", app).forEach((c) => c.onchange = () => { chk[c.dataset.k] = c.checked; c.nextElementSibling.classList.toggle("got", c.checked); save("shop"); });
    $("#stepnote", app).textContent = n !== r.portions ? `Mengen in den Schritten beziehen sich auf ${r.portions} Portionen. Für ${n} Portionen entsprechend anpassen (Faktor ${de(f, 2)}).` : "";
  };
  const setN = (v) => { n = Math.max(1, Math.min(50, Math.round(v) || 1)); $("#por", app).value = n; S.portions[id] = n; save("portions"); draw(); };
  $("#minus", app).onclick = () => setN(n - 1); $("#plus", app).onclick = () => setN(n + 1);
  $("#por", app).onchange = (e) => setN(num(e.target.value));
  const listText = () => { const f = n / (r.portions || 1); return `${r.name} (${n} Portionen)\n` + r.ing.map((i) => `- ${fmtQty(i.q * f, i.u).replace(/<[^>]+>/g, "").trim()} ${i.n}`).join("\n"); };
  $("#copy", app).onclick = () => navigator.clipboard.writeText(listText()).then(() => toast("Einkaufsliste kopiert"), () => toast("Kopieren nicht möglich"));
  if ($("#share", app)) $("#share", app).onclick = () => navigator.share({ title: "Einkaufsliste", text: listText() }).catch(() => {});
  $("#reset", app).onclick = () => { S.shop[id] = {}; save("shop"); route(); };
  const star = () => { $("#rfav", app).textContent = isFav("r", id) ? "★ Favorit im Tagebuch" : "☆ Als Favorit im Tagebuch"; };
  star(); $("#rfav", app).onclick = () => { setFav("r", id, !isFav("r", id)); star(); };
  $("#dup", app).onclick = () => { const c = JSON.parse(JSON.stringify(r)); c.id = "c_" + uid(); c.name = r.name + " (Kopie)"; S.customRecipes[c.id] = c; save("customRecipes").then(() => go("redit:" + c.id)); };
  $("#del", app).onclick = () => confirmBox(builtin ? "Rezept ausblenden? Über Backup → Zurücksetzen kommt es wieder." : "Rezept endgültig löschen?", builtin ? "Ausblenden" : "Löschen", () => {
    if (builtin) { S.hiddenRecipes.push(id); save("hiddenRecipes"); } else { delete S.customRecipes[id]; save("customRecipes"); delete S.favs["r:" + id]; save("favs"); } go("rezepte"); }, true);
  draw();
}
function vRecipeEdit(app, id) {
  const fromDiary = id === "neu-tb", isNew = id === "neu" || fromDiary, src = isNew ? { name: "", portions: fromDiary ? 1 : 5, tags: fromDiary ? ["Gericht"] : [], time: "", eat: "", ing: [{ q: "", u: "g", n: "", f: null }], steps: [] } : recipeById(id);
  if (!src) return vRecipes(app);
  const d = JSON.parse(JSON.stringify(src));
  const names = Object.values(Object.assign({}, FOODS, S.customFoods)).map((f) => f.n);
  const extra = `<label class="f">Hinweis (z. B. Kalt essbar)</label><input id="eat" value="${esc(d.eat || "")}">
  <label class="f">Schlagworte (mit Komma getrennt)</label><input id="tags" value="${esc((d.tags || []).join(", "))}">`;
  const steps = `<h2>Zubereitung</h2><p class="small">Ein Schritt pro Zeile.</p><textarea id="steps" style="min-height:180px">${esc((d.steps || []).join("\n"))}</textarea>`;
  app.innerHTML = `<a class="back" href="javascript:history.back()">‹ Zurück</a><h1>${fromDiary ? "Eigenes Rezept" : isNew ? "Neues Rezept" : "Rezept bearbeiten"}</h1>${fromDiary ? '<p class="sub">Trage Name und Zutaten ein. Das Rezept steht danach im Tagebuch unter Favoriten und im Reiter Rezepte.</p>' : ""}
  <label class="f">Name</label><input id="n" value="${esc(d.name)}" placeholder="z. B. Chili sin Carne">
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><div><label class="f">Portionen</label><input id="por" inputmode="numeric" value="${esc(d.portions)}"></div><div><label class="f">Zeit (Minuten)</label><input id="time" inputmode="numeric" value="${esc(d.time || "")}"></div></div>
  ${fromDiary ? "" : extra}
  <h2>Zutaten für ${'<span id="pn">' + esc(d.portions) + "</span>"} Portionen</h2><p class="small">Menge, Einheit, Zutat. Bekannte Zutaten werden erkannt und für die Nährwerte genutzt. Gewürze brauchen keine Menge.</p>
  <datalist id="foods">${names.map((x) => `<option value="${esc(x)}">`).join("")}</datalist>
  <div id="ings"></div><button class="btn sec small" id="addi">+ Zutat</button>
  ${fromDiary ? `<details style="margin-top:14px"><summary>Zubereitung, Hinweis, Schlagworte (optional)</summary>${extra}${steps}</details>` : steps}
  <details style="margin-top:14px"><summary>Nährwerte selbst eintragen (statt berechnen)</summary><p class="small">Nur ausfüllen, wenn du die Werte pro Portion genau kennst.</p>
   <div class="nutri" style="text-align:left">${[["k", "kcal"], ["p", "Eiweiß g"], ["c", "Kohlenhydr. g"], ["f", "Fett g"]].map(([k, l]) => `<div><span>${l}</span><input inputmode="decimal" data-m="${k}" value="${esc((d.manual || {})[k] || "")}"></div>`).join("")}</div></details>
  <div class="btns" style="margin-top:20px"><button class="btn wide" id="save">Speichern</button></div>`;
  const box = $("#ings", app);
  const drawIngs = () => {
    box.innerHTML = d.ing.map((i, k) => { const f = food(i.f);
      const meta = !i.n ? "" : f ? `<div class="ingmeta">✓ ${esc(f.n)} · ${f.k} kcal, ${f.p} g Eiweiß /100 g${grams(i) == null && i.q ? ' · <span style="color:var(--acc)">Einheit unbekannt, bitte in g angeben</span>' : ""}</div>`
        : isFree(i.n) || !i.q ? `<div class="ingmeta">ohne Nährwerte</div>` : `<div class="ingmeta bad">Unbekannte Zutat. <a href="#" data-food="${k}" style="color:inherit">Nährwerte eintragen</a></div>`;
      return `<div class="ingrow" data-k="${k}"><input inputmode="decimal" data-f="q" value="${esc(i.q)}" placeholder="Menge"><select data-f="u">${UNITS.map((u) => `<option ${u === i.u ? "selected" : ""}>${u}</option>`).join("")}<option value="" ${!i.u ? "selected" : ""}>–</option></select><input data-f="n" list="foods" value="${esc(i.n)}" placeholder="Zutat"><button class="x" data-x="${k}" aria-label="entfernen">✕</button>${meta}
       <label class="small" style="grid-column:1/5;display:flex;gap:6px;align-items:center;margin-top:-2px"><input type="checkbox" data-f="v" ${i.v ? "checked" : ""} style="width:18px;height:18px;min-height:0">Vorrat (Öl, Gewürze …)</label></div>`; }).join("");
    $$(".ingrow", box).forEach((row) => { const i = d.ing[+row.dataset.k];
      $$("[data-f]", row).forEach((el) => el.onchange = () => { const k = el.dataset.f;
        if (k === "q") i.q = num(el.value) || ""; else if (k === "v") i.v = el.checked; else i[k] = el.value;
        if (k === "n") i.f = findFood(i.n) || null; drawIngs(); }); });
    $$("[data-x]", box).forEach((b) => b.onclick = () => { d.ing.splice(+b.dataset.x, 1); drawIngs(); });
    $$("[data-food]", box).forEach((a) => a.onclick = (ev) => { ev.preventDefault(); foodSheet(d.ing[+a.dataset.food], drawIngs); });
  };
  drawIngs();
  $("#addi", app).onclick = () => { d.ing.push({ q: "", u: "g", n: "", f: null }); drawIngs(); $$("[data-f=q]", box).pop().focus(); };
  $("#por", app).oninput = (e) => $("#pn", app).textContent = e.target.value;
  $("#save", app).onclick = () => {
    d.name = $("#n", app).value.trim(); if (!d.name) return toast("Bitte einen Namen eingeben");
    d.portions = Math.max(1, Math.round(num($("#por", app).value) || 1)); d.time = num($("#time", app).value) || ""; d.eat = $("#eat", app).value.trim();
    d.tags = $("#tags", app).value.split(",").map((t) => t.trim()).filter(Boolean);
    d.steps = $("#steps", app).value.split("\n").map((t) => t.trim()).filter(Boolean);
    d.ing = d.ing.filter((i) => i.n && i.n.trim());
    const m = {}; $$("[data-m]", app).forEach((el) => { const v = num(el.value); if (v != null) m[el.dataset.m] = v; }); d.manual = m.k ? m : null;
    const nid = isNew ? "c_" + uid() : id; d.id = nid; S.customRecipes[nid] = d;
    save("customRecipes").then(() => { toast(isNew ? "Rezept gespeichert, steht jetzt unter Favoriten" : "Rezept gespeichert"); if (fromDiary) { pendingAdd = { type: "r", ref: nid, meal: newDishMeal }; newDishMeal = null; } go(fromDiary ? "tagebuch" : "r:" + nid); });
  };
}
function foodSheet(ing, done) {
  sheet(`<h2 style="margin-top:0">Nährwerte für „${esc(ing.n)}“</h2><p class="small">Pro 100 g, steht meist auf der Packung. Wird für alle Rezepte gemerkt.</p>
   <div class="nutri" style="text-align:left">${[["k", "kcal"], ["p", "Eiweiß"], ["c", "Kohlenhydr."], ["f", "Fett"]].map(([k, l]) => `<div><span>${l}</span><input inputmode="decimal" data-n="${k}"></div>`).join("")}</div>
   <label class="f">Gewicht pro Stück/Dose/Packung in g (optional)</label><input inputmode="decimal" id="pc" placeholder="z. B. 400">
   <div class="btns"><button class="btn" data-ok>Speichern</button><button class="btn sec" data-close>Abbrechen</button></div>`, (m) => {
    $("[data-ok]", m).onclick = () => { const f = { n: ing.n, fi: 0 }; $$("[data-n]", m).forEach((el) => f[el.dataset.n] = num(el.value) || 0);
      const pc = num($("#pc", m).value); if (pc) f.u = { Stk: pc, Dose: pc, Pck: pc, Becher: pc };
      if (!f.k) return toast("Bitte mindestens kcal eintragen");
      const k = "c_" + uid(); S.customFoods[k] = f; ing.f = k; save("customFoods"); m.remove(); done(); };
  });
}

/* ---------- Backup ---------- */
function vMore(app) {
  const lb = S.meta.lastBackup;
  app.innerHTML = `<h1>Backup</h1><p class="sub">Alle Daten liegen nur auf diesem iPhone. Sichere sie regelmäßig, z. B. in iCloud Drive.</p>
  <div class="card"><h3>Daten sichern</h3><p class="small">${lb ? "Letztes Backup: " + new Date(lb).toLocaleDateString("de-DE") : "Noch kein Backup."} · ${S.logs.length} Trainingseinträge, ${Object.keys(S.customEx).length} eigene/angepasste Übungen, ${Object.keys(S.customRecipes).length} eigene Rezepte, ${Object.keys(S.diary).length} Tagebuch-Tage</p>
   <button class="btn wide" id="exp">Backup erstellen</button><p class="small">Im Teilen-Menü „In Dateien sichern“ → iCloud Drive wählen.</p></div>
  <div class="card"><h3>Backup wiederherstellen</h3><p class="small">Ersetzt die Daten auf diesem Gerät durch die Datei.</p><label class="btn sec wide" style="display:flex;justify-content:center;align-items:center">Backup-Datei wählen<input type="file" accept=".json,application/json" id="imp" hidden></label></div>
  <div class="card"><h3>Hinweise</h3><ul class="small"><li>Öffne FitPlan immer über das Symbol auf dem Home-Bildschirm. Safari und die Home-Bildschirm-App haben getrennte Speicher.</li><li>Die App funktioniert offline, auch im Studio ohne Empfang.</li><li>Speicher: <span id="pers">wird geprüft …</span></li></ul></div>
  <div class="card"><h3>Foto-Erkennung für Geräte</h3><p class="small">${gemKey.get() ? "Eingerichtet. Der Schlüssel liegt nur auf diesem iPhone und ist nicht im Backup." : "Noch nicht eingerichtet. Dafür brauchst du einen kostenlosen Schlüssel von Google."}</p><div class="btns"><button class="btn sec small" id="gkey">${gemKey.get() ? "Schlüssel ändern" : "Einrichten"}</button>${gemKey.get() ? `<button class="btn danger small" id="gkdel">Schlüssel entfernen</button>` : ""}</div></div>
  <div class="card"><h3>Zurücksetzen</h3><p class="small">Ausgeblendete Übungen und Rezepte wieder anzeigen.</p><button class="btn sec small" id="unhide">Alles wieder einblenden</button></div>
  <p class="small" style="text-align:center">FitPlan ${VERSION}</p>`;
  $("#exp", app).onclick = exportBackup;
  $("#gkey", app).onclick = () => keySheet();
  if ($("#gkdel", app)) $("#gkdel", app).onclick = () => { gemKey.set(""); toast("Schlüssel entfernt"); route(); };
  $("#imp", app).onchange = (e) => importBackup(e.target.files[0]);
  $("#unhide", app).onclick = () => { S.hiddenEx = []; S.hiddenRecipes = []; save("hiddenEx"); save("hiddenRecipes"); toast("Alles wieder sichtbar"); };
  (navigator.storage && navigator.storage.persisted ? navigator.storage.persisted() : Promise.resolve(null)).then((p) => { $("#pers", app).textContent = p ? "dauerhaft geschützt" : p === false ? "vom System verwaltet, deshalb Backups machen" : "unbekannt"; });
}
async function exportBackup() {
  const data = { app: "fitplan", version: VERSION, created: new Date().toISOString() }; KEYS.forEach((k) => data[k] = S[k]);
  const name = `FitPlan-Backup-${today()}.json`, blob = new Blob([JSON.stringify(data)], { type: "application/json" });
  const mark = () => { S.meta.lastBackup = Date.now(); save("meta"); };
  try {
    const file = new File([blob], name, { type: "application/json" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); mark(); toast("Backup erstellt"); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); mark(); toast("Backup heruntergeladen");
}
function importBackup(file) {
  if (!file) return;
  const rd = new FileReader();
  rd.onload = () => { let d; try { d = JSON.parse(rd.result); } catch (e) { return toast("Datei ist kein gültiges Backup"); }
    if (!d || d.app !== "fitplan") return toast("Datei ist kein FitPlan-Backup");
    confirmBox(`Backup vom ${new Date(d.created).toLocaleDateString("de-DE")} laden? Die aktuellen Daten auf diesem Gerät werden ersetzt.`, "Wiederherstellen", async () => {
      for (const k of KEYS) { S[k] = d[k] !== undefined ? d[k] : JSON.parse(JSON.stringify(DEFAULTS[k])); await save(k); }
      toast("Backup wiederhergestellt"); go("training"); }, true); };
  rd.readAsText(file);
}

/* ---------- Start ---------- */
(async function init() {
  await Store.open();
  const data = await Store.all();
  for (const k of KEYS) if (data[k] !== undefined) S[k] = data[k];
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  window.addEventListener("hashchange", route); route();
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    let reloaded = false, hadCtrl = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadCtrl && !reloaded) { reloaded = true; location.reload(); } });
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => { reg.update().catch(() => {});
      reg.addEventListener("updatefound", () => { const nw = reg.installing; nw && nw.addEventListener("statechange", () => {
        if (nw.state === "installed" && navigator.serviceWorker.controller) { const b = document.createElement("div"); b.className = "toast"; b.innerHTML = 'Neue Version da. <u>Jetzt laden</u>'; b.onclick = () => location.reload(); document.body.appendChild(b); } }); });
    }).catch(() => {});
  }
})();
