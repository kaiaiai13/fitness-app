/* FitPlan – Ernährungstagebuch und Ziele. Nutzt die Hilfsfunktionen aus app.js. */
"use strict";
const MEALS = [["frueh", "Frühstück"], ["mittag", "Mittagessen"], ["abend", "Abendessen"], ["snack", "Snacks"]];
const GOALS = [["abnehmen", "Abnehmen"], ["muskeln", "Muskeln aufbauen"], ["definieren", "Definieren"], ["halten", "Gewicht halten"], ["ausdauer", "Ausdauer verbessern"]];
const ACTIVITY = [[1.3, "Wenig Bewegung", "Bürojob, kaum Sport"], [1.45, "Etwas aktiv", "1–2 × Sport pro Woche"], [1.6, "Aktiv", "3–5 × Sport pro Woche"], [1.75, "Sehr aktiv", "6–7 × Sport oder körperliche Arbeit"]];
const NKEYS = [["p", "Eiweiß", "var(--prot)"], ["c", "Kohlenhydrate", "var(--carb)"], ["f", "Fett", "var(--fat)"], ["fi", "Ballaststoffe", "var(--mute)"]];
let diaryDate = null;

/* ---------- Ziele berechnen ---------- */
function curWeight() { const ws = (S.profile.weights || []).slice().sort((a, b) => a.date < b.date ? -1 : 1); return ws.length ? ws[ws.length - 1].kg : null; }
function targets() {
  const pr = S.profile, w = curWeight(), h = pr.height, a = pr.age;
  if (!w || !h || !a) return null;
  const bmr = 10 * w + 6.25 * h - 5 * a + (pr.sex === "w" ? -161 : 5);
  const tdee = bmr * (pr.pal || 1.6);
  const g = new Set(pr.goals || []), lose = g.has("abnehmen"), def = g.has("definieren"), gain = g.has("muskeln");
  let adj = 0, why = "Erhaltungsbedarf";
  if (lose && gain) { adj = -0.15; why = "15 % unter Bedarf: Fett verlieren und dabei Muskeln aufbauen"; }
  else if (lose) { adj = -0.2; why = "20 % unter Bedarf zum Abnehmen"; }
  else if (def && gain) { adj = -0.1; why = "10 % unter Bedarf: definieren mit Muskelaufbau"; }
  else if (def) { adj = -0.15; why = "15 % unter Bedarf zum Definieren"; }
  else if (gain) { adj = 0.08; why = "8 % über Bedarf für Muskelaufbau"; }
  const k = Math.round(tdee * (1 + adj) / 10) * 10;
  const pkg = lose || def ? 2.0 : gain ? 1.8 : g.has("ausdauer") ? 1.5 : 1.6;
  const p = Math.round(w * pkg);
  const f = Math.round(Math.max(w * 0.8, k * (g.has("ausdauer") ? 0.25 : 0.28) / 9));
  const c = Math.max(0, Math.round((k - p * 4 - f * 9) / 4));
  return { k, p, c, f, fi: 30, bmr: Math.round(bmr), tdee: Math.round(tdee), why, pkg };
}

/* ---------- Lebensmittel und Portionen ---------- */
function unitsOf(fk) { const f = food(fk); if (!f) return ["g"]; return ["g"].concat(f.ml ? ["ml"] : [], Object.keys(f.u || {})); }
function perUnit(fk, unit) {
  const f = food(fk); if (!f) return null;
  const g = unit === "g" || unit === "ml" ? 1 : (f.u && f.u[unit]) || ({ EL: 12, TL: 5 })[unit]; if (!g) return null;
  const o = {}; for (const k of ["k", "p", "c", "f", "fi"]) o[k] = (f[k] || 0) * g / 100; return o;
}
function sumN(list) { const t = { k: 0, p: 0, c: 0, f: 0, fi: 0 }; for (const e of list) for (const k in t) t[k] += (e.per[k] || 0) * e.amount; return t; }
function nOf(e) { const o = {}; for (const k in e.per) o[k] = e.per[k] * e.amount; return o; }
function dayList(d) { return S.diary[d] || []; }
function addDays(d, n) { const [y, m, dd] = d.split("-").map(Number); const x = new Date(y, m - 1, dd + n); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
function dayLabel(d) {
  if (d === today()) return "Heute"; if (d === addDays(today(), -1)) return "Gestern";
  const [y, m, dd] = d.split("-").map(Number); return new Date(y, m - 1, dd).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" });
}
function defaultMeal() { const h = new Date().getHours(); return h < 10 ? "frueh" : h < 15 ? "mittag" : h < 17 ? "snack" : "abend"; }
function amountText(e) { return e.unit === "Portion" ? `${de(e.amount)} ${e.amount === 1 ? "Portion" : "Portionen"}` : `${de(e.amount)} ${e.unit}`; }
const norm = (s) => s.toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss");

/* ---------- Ansicht: Tagebuch ---------- */
function vDiary(app) {
  if (!diaryDate) diaryDate = today();
  const d = diaryDate, list = dayList(d), t = targets(), sum = sumN(list);
  const week = Array.from({ length: 7 }, (_, i) => addDays(d, i - 6));
  const dot = (x) => { const s = sumN(dayList(x)).k; if (!s) return "var(--line)"; if (!t) return "var(--navy)"; const r = s / t.k; return r > 1.08 ? "var(--danger)" : r > 0.85 ? "var(--ok)" : "var(--carb)"; };
  const bar = (key, label, col) => {
    const have = sum[key], goal = t && t[key];
    const minGoal = key === "p" || key === "fi"; // Eiweiß und Ballaststoffe: Mindestziel, mehr ist okay
    const pct = goal ? Math.min(100, have / goal * 100) : 0, over = goal && !minGoal && have > goal * 1.05, reached = goal && minGoal && have >= goal * 0.97;
    const txt = !goal ? "" : over ? ` · <span style="color:var(--danger)">${Math.round(have - goal)} g drüber</span>` : reached ? ` · <span style="color:var(--ok)">Ziel erreicht</span>` : ` · noch ${Math.max(0, Math.round(goal - have))} g`;
    return `<div class="nb"><div class="nbh"><span>${label}</span><span><b>${Math.round(have)}</b>${goal ? ` / ${goal} g` : " g"}${txt}</span></div><div class="nbt"><span style="width:${pct}%;background:${over ? "var(--danger)" : col}"></span></div></div>`;
  };
  const left = t ? t.k - sum.k : null;
  app.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><h1>Tagebuch</h1><a class="btn sec small" href="#ziele" style="text-decoration:none">Ziele</a></div>
  <div class="daynav"><button id="prev" aria-label="Vortag">‹</button><label><span>${esc(dayLabel(d))}</span><input type="date" id="pick" value="${d}" max="${today()}"></label><button id="next" aria-label="nächster Tag" ${d >= today() ? "disabled" : ""}>›</button></div>
  <div class="week">${week.map((x) => `<button data-d="${x}" class="${x === d ? "on" : ""}"><span>${["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(x + "T12:00").getDay()]}</span><i style="background:${dot(x)}"></i></button>`).join("")}</div>
  <div class="card">
   ${t ? `<div class="kline"><div><div class="kcal">${Math.round(sum.k)}</div><div class="small">von ${t.k} kcal gegessen</div></div><div style="text-align:right"><div class="kleft" style="color:${left < -0.05 * t.k ? "var(--danger)" : left < 0 ? "var(--carb)" : "var(--ok)"}">${left >= 0 ? Math.round(left) : Math.round(-left)}</div><div class="small">${left >= 0 ? "kcal übrig" : "kcal zu viel"}</div></div></div>
    <div class="nbt big"><span style="width:${Math.min(100, sum.k / t.k * 100)}%;background:${sum.k > t.k * 1.05 ? "var(--danger)" : "var(--ok)"}"></span></div>`
    : `<div class="kcal">${Math.round(sum.k)} <span style="font-size:18px">kcal</span></div><a href="#ziele" class="hint" style="display:block;text-decoration:none">Lege deine Ziele fest, dann zeigt dir das Tagebuch, was dir heute noch fehlt.</a>`}
   ${NKEYS.map(([k, l, c]) => bar(k, l, c)).join("")}
  </div>
  ${MEALS.map(([m, ml]) => { const es = list.filter((e) => e.meal === m), s = sumN(es);
    return `<div class="meal"><div class="mealh"><h3>${ml}</h3><span class="small">${es.length ? Math.round(s.k) + " kcal · " + Math.round(s.p) + " g Eiweiß" : ""}</span><button class="btn sec small" data-add="${m}">+</button></div>
     ${es.length ? `<div class="list">${es.map((e) => { const n = nOf(e); return `<a class="row" data-e="${esc(e.id)}"><span class="grow">${esc(e.name)}<br><span class="small">${esc(amountText(e))} · ${Math.round(n.p)} g Eiweiß</span></span><b>${Math.round(n.k)}</b></a>`; }).join("")}</div>` : ""}</div>`; }).join("")}
  <button class="btn acc wide" id="addbig" style="margin-top:14px">+ Essen hinzufügen</button>
  ${list.length === 0 && d !== today() ? "" : ""}
  ${dayList(addDays(d, -1)).length && !list.length ? `<button class="btn sec wide" id="copyy" style="margin-top:8px">Alles von ${esc(dayLabel(addDays(d, -1)))} übernehmen</button>` : ""}`;
  $("#prev", app).onclick = () => { diaryDate = addDays(d, -1); route(); };
  $("#next", app).onclick = () => { if (d < today()) { diaryDate = addDays(d, 1); route(); } };
  $("#pick", app).onchange = (e) => { if (e.target.value) { diaryDate = e.target.value > today() ? today() : e.target.value; route(); } };
  $$(".week button", app).forEach((b) => b.onclick = () => { if (b.dataset.d <= today()) { diaryDate = b.dataset.d; route(); } });
  $$("[data-add]", app).forEach((b) => b.onclick = () => addSheet(b.dataset.add));
  $("#addbig", app).onclick = () => addSheet(d === today() ? defaultMeal() : "mittag");
  $$("[data-e]", app).forEach((a) => a.onclick = () => editEntry(list.find((e) => e.id === a.dataset.e)));
  if ($("#copyy", app)) $("#copyy", app).onclick = () => { S.diary[d] = dayList(addDays(d, -1)).map((e) => Object.assign({}, e, { id: uid() })); save("diary").then(route); };
}

/* Alle auswählbaren Einträge: Gerichte (pro Portion) und Lebensmittel */
function searchItems() {
  const out = allRecipes().map((r) => ({ type: "r", ref: r.id, name: r.name, sub: "Gericht", k: nutrition(r).per.k, unit: "Portion" }));
  const fs = Object.assign({}, FOODS, S.customFoods);
  for (const k in fs) out.push({ type: "f", ref: k, name: fs[k].n, sub: S.customFoods[k] ? "Eigenes Lebensmittel" : "Lebensmittel", k: fs[k].k, unit: "100 g" });
  return out;
}
function recents() {
  const seen = new Set(), out = [];
  const days = Object.keys(S.diary).sort().reverse();
  for (const d of days) for (const e of S.diary[d].slice().reverse()) { const key = e.type + ":" + e.ref; if (!seen.has(key) && out.length < 12) { seen.add(key); out.push(e); } }
  return out;
}
function addSheet(meal) {
  const items = searchItems();
  const m = sheet(`<h2 style="margin-top:0">Was hast du gegessen?</h2><button class="btn wide" id="scan" style="margin-bottom:10px">▮▯▮▮ Strichcode scannen</button><input type="search" id="sq" placeholder="Suchen, z. B. Skyr, Banane, Bowl" autocomplete="off"><div id="sr"></div>
   <div class="btns"><button class="btn sec small" id="newfood">+ Neues Lebensmittel</button><button class="btn sec small" id="newdish">+ Neues Gericht aus Zutaten</button></div><button class="btn sec wide" data-close>Schließen</button>`);
  const draw = () => {
    const q = norm($("#sq", m).value.trim());
    let html;
    if (!q) {
      const rc = recents();
      html = rc.length ? `<h3 style="margin-top:12px">Zuletzt gegessen</h3><div class="list">${rc.map((e) => `<a class="row" data-t="${e.type}" data-r="${esc(e.ref)}" data-u="${esc(e.unit)}" data-a="${e.amount}"><span class="grow">${esc(e.name)}<br><span class="small">${esc(amountText(e))}</span></span><b>${Math.round(nOf(e).k)}</b></a>`).join("")}</div>` : `<p class="small">Tippe oben, um zu suchen. Gerichte aus deinen Rezepten und viele Lebensmittel sind schon drin.</p>`;
    } else {
      const words = q.split(/\s+/);
      const hits = items.filter((x) => words.every((w) => norm(x.name).includes(w))).sort((a, b) => (norm(a.name).startsWith(q) ? 0 : 1) - (norm(b.name).startsWith(q) ? 0 : 1) || (a.type === "r" ? -1 : 1) - (b.type === "r" ? -1 : 1)).slice(0, 40);
      html = hits.length ? `<div class="list" style="margin-top:10px">${hits.map((x) => `<a class="row" data-t="${x.type}" data-r="${esc(x.ref)}"><span class="grow">${esc(x.name)}<br><span class="small">${x.sub} · ${Math.round(x.k)} kcal pro ${x.unit}</span></span><span class="chev"></span></a>`).join("")}</div>`
        : `<p class="small" style="margin-top:10px">Nichts gefunden. Lege es mit „Neues Lebensmittel“ an, die App merkt es sich.</p>`;
    }
    $("#sr", m).innerHTML = html;
    $$("#sr [data-t]", m).forEach((a) => a.onclick = () => { m.remove(); amountSheet({ type: a.dataset.t, ref: a.dataset.r, unit: a.dataset.u, amount: num(a.dataset.a), meal }); });
  };
  $("#sq", m).oninput = draw; draw(); setTimeout(() => $("#sq", m).focus(), 50);
  $("#newfood", m).onclick = () => { const name = $("#sq", m).value.trim(); m.remove(); newFoodSheet(name, (fk) => amountSheet({ type: "f", ref: fk, meal })); };
  $("#newdish", m).onclick = () => { m.remove(); go("redit:neu-tb"); };
  $("#scan", m).onclick = () => { m.remove(); scanToDiary(meal); };
}
function amountSheet(o, existing) {
  const isR = o.type === "r", r = isR && recipeById(o.ref), f = !isR && food(o.ref);
  if (!r && !f) return toast("Eintrag nicht mehr vorhanden");
  const name = isR ? r.name : f.n, units = isR ? ["Portion"] : unitsOf(o.ref);
  let unit = o.unit && units.includes(o.unit) ? o.unit : isR ? "Portion" : units.find((u) => u !== "g" && u !== "ml") || "g";
  let amount = o.amount || (unit === "g" || unit === "ml" ? 100 : 1), meal = o.meal || defaultMeal();
  const per = () => isR ? nutrition(r).per : perUnit(o.ref, unit);
  const m = sheet(`<h2 style="margin-top:0">${esc(name)}</h2>
   <label class="f">Menge</label><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px"><input id="am" inputmode="decimal" value="${de(amount, 2)}"><select id="un">${units.map((u) => `<option ${u === unit ? "selected" : ""}>${u}</option>`).join("")}</select></div>
   <div class="btns" id="quick"></div>
   <label class="f">Mahlzeit</label><div class="seg" id="ml">${MEALS.map(([k, l]) => `<button data-v="${k}" class="${k === meal ? "on" : ""}">${l.replace("essen", "")}</button>`).join("")}</div>
   <div class="nutri" id="pv" style="margin-top:14px"></div>
   <div class="btns" style="margin-top:14px"><button class="btn wide" id="ok">${existing ? "Speichern" : "Hinzufügen"}</button>${existing ? '<button class="btn danger wide" id="del">Eintrag löschen</button>' : ""}<button class="btn sec wide" data-close>Abbrechen</button></div>`);
  const quick = () => { const qs = unit === "g" || unit === "ml" ? [50, 100, 150, 200, 250] : [0.5, 1, 1.5, 2, 3];
    $("#quick", m).innerHTML = qs.map((q) => `<button class="btn sec small" data-q="${q}">${de(q)}</button>`).join("");
    $$("[data-q]", m).forEach((b) => b.onclick = () => { amount = +b.dataset.q; $("#am", m).value = de(amount, 2); pv(); }); };
  const pv = () => { const p = per(); if (!p) { $("#pv", m).innerHTML = '<p class="small">Für diese Einheit fehlt das Gewicht.</p>'; return; }
    $("#pv", m).innerHTML = `<div><b>${Math.round(p.k * amount)}</b><span>kcal</span></div><div><b style="color:var(--prot)">${Math.round(p.p * amount)} g</b><span>Eiweiß</span></div><div><b style="color:var(--carb)">${Math.round(p.c * amount)} g</b><span>Kohlenhydr.</span></div><div><b style="color:var(--fat)">${Math.round(p.f * amount)} g</b><span>Fett</span></div>`; };
  $("#am", m).oninput = (e) => { amount = num(e.target.value) || 0; pv(); };
  $("#un", m).onchange = (e) => { const was = unit; unit = e.target.value; if ((was === "g") !== (unit === "g")) { amount = unit === "g" || unit === "ml" ? 100 : 1; $("#am", m).value = amount; } quick(); pv(); };
  $$("#ml button", m).forEach((b) => b.onclick = () => { meal = b.dataset.v; $$("#ml button", m).forEach((x) => x.classList.toggle("on", x === b)); });
  quick(); pv();
  $("#ok", m).onclick = () => {
    const p = per(); if (!p || !(amount > 0)) return toast("Bitte eine Menge eingeben");
    const d = diaryDate || today(), list = S.diary[d] || (S.diary[d] = []);
    const e = { id: existing ? existing.id : uid(), type: o.type, ref: o.ref, name, unit, amount, meal, per: p };
    if (existing) list[list.findIndex((x) => x.id === existing.id)] = e; else list.push(e);
    save("diary").then(() => { m.remove(); toast(existing ? "Gespeichert" : `${name} hinzugefügt`); route(); });
  };
  if ($("#del", m)) $("#del", m).onclick = () => { const d = diaryDate || today(); S.diary[d] = dayList(d).filter((x) => x.id !== existing.id); save("diary").then(() => { m.remove(); route(); }); };
  setTimeout(() => { const a = $("#am", m); a.focus(); a.select(); }, 50);
}
function editEntry(e) { if (e) amountSheet({ type: e.type, ref: e.ref, unit: e.unit, amount: e.amount, meal: e.meal }, e); }
function newFoodSheet(name, done, pre) {
  sheet(`<h2 style="margin-top:0">Neues Lebensmittel</h2><p class="small">Die Werte pro 100 g stehen auf der Packung. Die App merkt sich das Lebensmittel.</p>
   <button class="btn sec wide" id="lbl">▮▯▮▮ Strichcode scannen und Werte holen</button><div id="ai"></div>
   <label class="f">Name</label><input id="fn" value="${esc(name)}" placeholder="z. B. Proteinriegel Schoko">
   <div class="nutri" style="text-align:left;margin-top:10px">${[["k", "kcal"], ["p", "Eiweiß g"], ["c", "Kohlenhydr. g"], ["f", "Fett g"], ["fi", "Ballastst. g"]].map(([k, l]) => `<div><span>${l}</span><input inputmode="decimal" data-n="${k}"></div>`).join("")}</div>
   <label class="f">Eine Portion/ein Stück wiegt (optional)</label><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px"><input id="pg" inputmode="decimal" placeholder="Gramm, z. B. 60"><select id="pu"><option>Stk</option><option>Portion</option><option>Riegel</option><option>Scheibe</option><option>Becher</option><option>Glas</option><option>Packung</option></select></div>
   <div class="btns" style="margin-top:14px"><button class="btn wide" data-ok>Speichern</button><button class="btn sec wide" data-close>Abbrechen</button></div>`, (m) => {
    $("#lbl", m).onclick = () => scanIntoForm(m); fillFoodForm(m, pre);
    $("[data-ok]", m).onclick = () => {
      const f = { n: $("#fn", m).value.trim(), fi: 0 }; if (m.dataset.ml) f.ml = true; if (!f.n) return toast("Bitte einen Namen eingeben");
      $$("[data-n]", m).forEach((el) => f[el.dataset.n] = num(el.value) || 0); if (!f.k) return toast("Bitte mindestens kcal eintragen");
      const pg = num($("#pg", m).value); if (pg) f.u = { [$("#pu", m).value]: pg }; if (m.dataset.ean) f.ean = m.dataset.ean;
      const k = "c_" + uid(); S.customFoods[k] = f; save("customFoods").then(() => { m.remove(); toast("Lebensmittel gespeichert"); done(k); });
    };
  });
}

/* ---------- Ansicht: Ziele ---------- */
function vGoals(app) {
  const pr = S.profile, t = targets(), ws = (pr.weights || []).slice().sort((a, b) => a.date < b.date ? -1 : 1);
  app.innerHTML = `<a class="back" href="#tagebuch">‹ Tagebuch</a><h1>Ziele</h1><p class="sub">Aus diesen Angaben berechnet die App deine Tageswerte.</p>
  ${t ? `<div class="card"><div class="small">Dein Tagesziel</div><div class="kcal">${t.k} <span style="font-size:18px">kcal</span></div>
    <div class="nutri" style="margin-top:10px"><div><b style="color:var(--prot)">${t.p} g</b><span>Eiweiß</span></div><div><b style="color:var(--carb)">${t.c} g</b><span>Kohlenhydr.</span></div><div><b style="color:var(--fat)">${t.f} g</b><span>Fett</span></div><div><b>${t.fi} g</b><span>Ballaststoffe</span></div></div>
    <details style="margin-top:8px"><summary>So wird gerechnet</summary><p class="small">Grundumsatz ${t.bmr} kcal (Mifflin-St Jeor) × Aktivität ${de(pr.pal || 1.6, 2)} = Bedarf ${t.tdee} kcal. Davon ${esc(t.why)}. Eiweiß ${de(t.pkg)} g pro kg Körpergewicht, Fett etwa 28 % der Kalorien, der Rest Kohlenhydrate, Ballaststoffe mindestens 30 g (DGE). Richtwerte, keine medizinische Beratung.</p></details></div>` : ""}
  <div class="card"><h3>Gewicht</h3>
   <div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-top:8px"><input id="wkg" inputmode="decimal" placeholder="Gewicht heute in kg" value=""><button class="btn" id="wsave">Eintragen</button></div>
   ${ws.length ? `<p class="small">Aktuell: <b>${de(ws[ws.length - 1].kg)} kg</b> (${fmtDate(ws[ws.length - 1].date)})${ws.length > 1 ? ` · seit ${fmtDate(ws[0].date)}: ${ws[ws.length - 1].kg - ws[0].kg > 0 ? "+" : ""}${de(ws[ws.length - 1].kg - ws[0].kg)} kg` : ""}</p>` : ""}
   ${ws.length > 1 ? `<div class="chart">${chart(ws.map((x) => ({ d: x.date, v: x.kg })))}</div>` : ""}
   ${ws.length ? `<details><summary>Alle Einträge</summary><table class="hist">${ws.slice().reverse().map((x) => `<tr><td>${fmtDate(x.date)}</td><td>${de(x.kg)} kg <button class="btn danger small" data-wd="${x.date}">✕</button></td></tr>`).join("")}</table></details>` : ""}</div>
  <div class="card"><h3>Über dich</h3>
   <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><div><label class="f">Größe (cm)</label><input id="h" inputmode="numeric" value="${esc(pr.height || "")}"></div><div><label class="f">Alter</label><input id="a" inputmode="numeric" value="${esc(pr.age || "")}"></div></div>
   <label class="f">Geschlecht</label><div class="seg" id="sex">${[["m", "Mann"], ["w", "Frau"]].map(([k, l]) => `<button data-v="${k}" class="${(pr.sex || "m") === k ? "on" : ""}">${l}</button>`).join("")}</div>
   <label class="f">Wie aktiv bist du?</label><div class="list" id="pal">${ACTIVITY.map(([v, l, s]) => `<a class="row" data-v="${v}"><span class="grow">${l}<br><span class="small">${s}</span></span><span class="radio ${(pr.pal || 1.6) === v ? "on" : ""}"></span></a>`).join("")}</div>
   <label class="f">Deine Ziele (mehrere möglich)</label><div class="checks">${GOALS.map(([k, l]) => `<label><input type="checkbox" value="${k}" ${(pr.goals || []).includes(k) ? "checked" : ""}>${l}</label>`).join("")}</div>
   <button class="btn wide" id="psave" style="margin-top:14px">Ziele speichern</button></div>`;
  let sex = pr.sex || "m", pal = pr.pal || 1.6;
  $$("#sex button", app).forEach((b) => b.onclick = () => { sex = b.dataset.v; $$("#sex button", app).forEach((x) => x.classList.toggle("on", x === b)); });
  $$("#pal [data-v]", app).forEach((a) => a.onclick = () => { pal = +a.dataset.v; $$("#pal .radio", app).forEach((x) => x.classList.toggle("on", x.parentElement === a)); });
  $("#wsave", app).onclick = () => { const kg = num($("#wkg", app).value); if (!kg || kg < 30 || kg > 300) return toast("Bitte ein Gewicht in kg eingeben");
    pr.weights = (pr.weights || []).filter((x) => x.date !== today()); pr.weights.push({ date: today(), kg }); save("profile").then(() => { toast("Gewicht gespeichert, Ziele aktualisiert"); route(); }); };
  $$("[data-wd]", app).forEach((b) => b.onclick = () => { pr.weights = pr.weights.filter((x) => x.date !== b.dataset.wd); save("profile").then(route); });
  $("#psave", app).onclick = () => {
    pr.height = num($("#h", app).value); pr.age = num($("#a", app).value); pr.sex = sex; pr.pal = pal;
    pr.goals = $$(".checks input:checked", app).map((x) => x.value);
    if (!pr.height || !pr.age) return toast("Bitte Größe und Alter eintragen");
    if (!curWeight()) return toast("Bitte oben noch dein Gewicht eintragen");
    if (!pr.goals.length) return toast("Bitte mindestens ein Ziel wählen");
    save("profile").then(() => { toast("Ziele gespeichert"); route(); });
  };
}
