/* FitPlan – Gerät fotografieren, Übung automatisch anlegen.
   Erkennung: Google Gemini (kostenloses Kontingent) mit dem eigenen Schlüssel des Nutzers.
   Der Schlüssel liegt nur in localStorage und kommt bewusst NICHT ins Backup. */
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const GEMINI_MODELS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite", "gemini-flash-latest"]; // der Reihe nach, falls eins fehlt oder voll ist
const gemKey = { get: () => { try { return localStorage.getItem("fitplan_gemini_key") || ""; } catch (e) { return ""; } },
  set: (v) => { try { v ? localStorage.setItem("fitplan_gemini_key", v) : localStorage.removeItem("fitplan_gemini_key"); return true; } catch (e) { return false; } } };
const MG_CAT = { brust_o: "brust", brust_m: "brust", brust_u: "brust", sch_v: "schulter", sch_s: "seite", sch_h: "hinten", trizeps: "trizeps", lat: "vertikal", ruecken_o: "horizontal", trapez: "trapez", ruecken_u: "rueckenunten",
  bizeps: "bizeps", unterarme: "bizeps", quad: "knie", einbeinig: "einbeinig", po: "huefte", beinbizeps: "beiniso", add: "beiniso", waden: "waden", bauch_g: "bauch", bauch_u: "bauch", bauch_s: "bauch", core: "bauch" };
let exDraft = null; // Vorschlag, den das Formular „Neue Übung“ übernimmt

class GeraetError extends Error { constructor(code, msg) { super(msg); this.code = code; } }

function geraetPrompt() {
  const list = (o) => Object.entries(o).map(([k, v]) => `${k} = ${v}`).join("; ");
  return `Du bist Fitnesstrainer. Auf dem Foto ist ein Trainingsgerät, eine Kraftmaschine oder Zubehör. Erkenne es und beschreibe die passenden Übungen auf Deutsch (Du-Form).
Regeln:
- erkannt=false, wenn kein Trainingsgerät zu sehen ist oder du es nicht bestimmen kannst. Nicht raten.
- uebungen: die übliche Übung zuerst. Bei vielseitigen Geräten (z. B. Kabelzug, Kurzhanteln, Bank) bis zu 3 sinnvolle, sonst genau 1. Beschriftung und Übungsbild auf dem Gerät beachten.
- name: kurzer deutscher Übungsname, wie er im Studio üblich ist, ohne Hersteller.
- vorhanden: id aus VORHANDENE ÜBUNGEN, wenn es dieselbe Übung am selben Gerätetyp ist, sonst "".
- mg: genau ein Schlüssel aus MUSKELGRUPPEN. cats: 1 bis 2 Schlüssel aus PLANPLATZ.
- fig: id aus SKIZZEN, deren Bewegung und Körperhaltung wirklich passt, sonst "".
- muskel: Hauptmuskel. hilfsmuskeln: kurz, mit Komma. equip: das Gerät. schema: z. B. "3 × 10–12".
- tipps: genau 3 kurze Sätze: Gerät einstellen, Ausführung, häufiger Fehler.
MUSKELGRUPPEN: ${list(MG_LABEL)}
PLANPLATZ: ${list(CATS)}
SKIZZEN: ${Object.keys(FIGS).map((k) => `${k} = ${figName(k)}`).join("; ")}
VORHANDENE ÜBUNGEN: ${allEx().map((e) => `${e.id} = ${e.name}`).join("; ")}`;
}
const STR = { type: "STRING" }, STRS = { type: "ARRAY", items: STR };
const GERAET_SCHEMA = { type: "OBJECT", required: ["erkannt", "geraet", "uebungen"], properties: { erkannt: { type: "BOOLEAN" }, geraet: STR,
  uebungen: { type: "ARRAY", items: { type: "OBJECT", required: ["name", "vorhanden", "mg", "cats", "fig", "muskel", "hilfsmuskeln", "equip", "schema", "tipps"],
    properties: { name: STR, vorhanden: STR, mg: STR, cats: STRS, fig: STR, muskel: STR, hilfsmuskeln: STR, equip: STR, schema: STR, tipps: STRS } } } } };

/* Antwort prüfen: nur bekannte Schlüssel übernehmen, Fehlendes sinnvoll ergänzen */
function toExercise(u) {
  const txt = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  const name = txt(u && u.name, 80); if (!name) return null;
  const known = Object.prototype.hasOwnProperty, arr = (v) => (Array.isArray(v) ? v : []);
  let cats = [...new Set(arr(u.cats))].filter((c) => typeof c === "string" && known.call(CATS, c)).slice(0, 2);
  const mg = known.call(MG_LABEL, u.mg) ? u.mg : cats.length ? CAT_MG[cats[0]] : null;
  if (!mg) return null;
  if (!cats.length) cats = [MG_CAT[mg]];
  return { name, cats, mg, eq: "gym", fig: known.call(FIGS, u.fig) ? u.fig : "", muscle: txt(u.muskel, 60) || null, help: txt(u.hilfsmuskeln, 120) || null, equip: txt(u.equip, 80) || null,
    scheme: /^\d+\s*[×x]\s*\d/.test(txt(u.schema, 30)) ? txt(u.schema, 30).replace("x", "×") : null, tips: arr(u.tipps).map((t) => txt(t, 200)).filter(Boolean).slice(0, 4),
    exists: allEx().some((e) => e.id === u.vorhanden) ? u.vorhanden : "" };
}

async function askGemini(dataUrl, signal) {
  const body = JSON.stringify({ contents: [{ role: "user", parts: [{ inlineData: { mimeType: "image/jpeg", data: dataUrl.split(",")[1] } }, { text: geraetPrompt() }] }],
    generationConfig: { responseMimeType: "application/json", responseSchema: GERAET_SCHEMA } });
  let last = null;
  for (const model of GEMINI_MODELS) {
    let res;
    try { res = await fetch(`${GEMINI_URL}/${model}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": gemKey.get() }, body, signal }); }
    catch (e) { if (signal.aborted) throw new GeraetError("zeit", "Die Erkennung hat zu lange gedauert. Bitte nochmal versuchen."); throw new GeraetError("netz", "Keine Verbindung. Für die Erkennung brauchst du kurz Internet."); }
    const d = await res.json().catch(() => null);
    if (res.ok) {
      const parts = ((((d || {}).candidates || [])[0] || {}).content || {}).parts || [];
      try { return JSON.parse(parts.filter((p) => !p.thought).map((p) => p.text || "").join("")); }
      catch (e) { last = new GeraetError("antwort", "Die Antwort war unvollständig. Bitte nochmal versuchen."); continue; }
    }
    const info = JSON.stringify((d && d.error) || {});
    if (res.status === 401 || res.status === 403 || /API_KEY_INVALID|API key not valid/i.test(info)) throw new GeraetError("schluessel", "Google nimmt den Schlüssel nicht an. Bitte prüfe ihn.");
    last = res.status === 429 ? new GeraetError("limit", "Das kostenlose Kontingent ist gerade aufgebraucht. Versuch es später nochmal.")
      : new GeraetError("dienst", "Der Erkennungsdienst antwortet gerade nicht. Versuch es später nochmal.");
  }
  throw last;
}
async function erkenneGeraet(dataUrl, signal) {
  const r = await askGemini(dataUrl, signal);
  const xs = r && r.erkannt && Array.isArray(r.uebungen) ? r.uebungen.map(toExercise).filter(Boolean).slice(0, 3) : [];
  if (!xs.length) throw new GeraetError("unklar", "Ich erkenne darauf kein Trainingsgerät. Fotografiere das ganze Gerät, am besten mit Beschriftung oder Übungsbild.");
  return { geraet: typeof r.geraet === "string" ? r.geraet : "", xs };
}

/* ---------- Ablauf ---------- */
function geraetFoto() { if (!gemKey.get()) return keySheet(); pickGeraet(); }
function pickGeraet() {
  $$("input[data-geraet]").forEach((x) => x.remove());
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.hidden = true; inp.dataset.geraet = "1"; document.body.appendChild(inp);
  inp.onchange = () => { const f = inp.files[0]; inp.remove(); if (f) geraetSheet(f); };
  inp.click();
}
function keySheet(msg) {
  sheet(`<h2 style="margin-top:0">Foto-Erkennung einrichten</h2>${msg ? `<div class="hint">${esc(msg)}</div>` : ""}
   <p>Einmalig nötig: ein kostenloser Schlüssel von Google Gemini.</p>
   <ol class="steps"><li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:var(--acc)">Google AI Studio öffnen</a> und mit deinem Google-Konto anmelden.</li><li>„API-Schlüssel erstellen“ antippen und den Schlüssel kopieren. Keine Zahlungsdaten hinterlegen, dann bleibt es kostenlos.</li><li>Schlüssel hier einfügen.</li></ol>
   <label class="f" for="gk">Schlüssel</label><input id="gk" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Hier einfügen">
   <p class="small">Der Schlüssel bleibt auf diesem iPhone und ist nicht im Backup. Deine Gerätefotos werden zur Erkennung an Google gesendet. Achte darauf, dass keine Personen zu sehen sind.</p>
   <div class="btns"><button class="btn" data-ok>Speichern und Foto machen</button><button class="btn sec" data-close>Abbrechen</button></div>`,
    (m) => $("[data-ok]", m).onclick = () => { const v = $("#gk", m).value.replace(/\s/g, "");
      if (!/^[\x21-\x7e]{20,}$/.test(v)) return toast("Bitte den ganzen Schlüssel einfügen");
      if (!gemKey.set(v)) return toast("Schlüssel konnte nicht gespeichert werden");
      m.remove(); if (curTab === "mehr") route(); pickGeraet(); });
}
async function geraetSheet(file) {
  const ctrl = new AbortController(), m = sheet(`<h2 style="margin-top:0">Gerät erkennen</h2><div id="gb"><p class="empty">Foto wird vorbereitet …</p></div><button class="btn sec wide" data-close>Abbrechen</button>`), box = $("#gb", m);
  const open = () => document.body.contains(m);
  const watch = setInterval(() => { if (!open()) { clearInterval(watch); ctrl.abort(); } }, 400), t = setTimeout(() => ctrl.abort(), 60000);
  let shot = "";
  try {
    let big; try { shot = await resizeImage(file); big = await smallImage(file, 1024); } catch (e) { throw new GeraetError("bild", "Das Bild konnte nicht gelesen werden."); }
    if (!open()) return;
    box.innerHTML = `<div class="fig"><img src="${shot}" alt="Dein Foto"></div><p style="text-align:center" role="status">Gerät wird erkannt …</p>`;
    const r = await erkenneGeraet(big, ctrl.signal); if (!open()) return;
    zeigeVorschlag(m, r, shot);
  } catch (e) {
    if (!open()) return;
    if (e.code === "schluessel") { m.remove(); return keySheet(e.message); }
    box.innerHTML = `${shot ? `<div class="fig"><img src="${shot}" alt="Dein Foto"></div>` : ""}<div class="hint" role="alert">${esc(e.code ? e.message : "Das hat nicht geklappt. Bitte nochmal versuchen.")}</div>
     <div class="btns">${shot && e.code !== "unklar" ? `<button class="btn" data-again>Nochmal versuchen</button>` : ""}<button class="btn ${shot && e.code !== "unklar" ? "sec" : ""}" data-new>Neues Foto</button>${shot ? `<button class="btn sec" data-man>Selbst ausfüllen</button>` : ""}</div>`;
    if ($("[data-again]", m)) $("[data-again]", m).onclick = () => { m.remove(); geraetSheet(file); };
    $("[data-new]", m).onclick = () => { m.remove(); pickGeraet(); };
    if ($("[data-man]", m)) $("[data-man]", m).onclick = () => { exDraft = { name: "", cats: [], eq: "gym", tips: [], fig: "", scheme: "", photo: shot, shot }; m.remove(); go("exedit:neu"); };
  } finally { clearInterval(watch); clearTimeout(t); }
}
function zeigeVorschlag(m, r, shot) {
  let i = 0, asPhoto = null; const box = $("#gb", m);
  const build = () => { const { exists, ...x } = r.xs[i]; x.shot = shot; if (asPhoto || !x.fig) x.photo = shot; return x; };
  const draw = () => {
    const x = r.xs[i], old = x.exists && exById(x.exists), d = build();
    box.innerHTML = `${r.xs.length > 1 ? `<p class="small">${esc(r.geraet || "Dieses Gerät")} passt für mehrere Übungen. Welche möchtest du?</p><div class="chips">${r.xs.map((y, j) => `<button data-i="${j}" class="${j === i ? "on" : ""}" aria-pressed="${j === i}">${esc(y.name)}</button>`).join("")}</div>` : ""}
     <h3 style="font-size:22px">${esc(x.name)}</h3><p><span class="pill">${esc(MG_LABEL[x.mg])}</span></p>${muscleLine(x)}
     <div class="fig">${figHtml(d)}</div>
     ${x.fig ? `<div class="seg"><button data-p="" class="${d.photo ? "" : "on"}">Skizze</button><button data-p="1" class="${d.photo ? "on" : ""}">Mein Foto</button></div>` : `<p class="small">Keine passende Skizze vorhanden, deshalb dein Foto.</p>`}
     ${x.tips.length ? `<ul>${x.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
     ${old ? `<div class="hint">Diese Übung hast du schon: ${esc(old.name)}.</div>` : ""}
     <div class="btns">${old ? `<button class="btn" data-old>Vorhandene öffnen</button>` : ""}<button class="btn ${old ? "sec" : "acc"}" data-save>${old ? "Trotzdem anlegen" : "Übung anlegen"}</button><button class="btn sec" data-edit>Anpassen</button></div>
     <p class="small">Automatisch erkannt. Bitte kurz prüfen, ob Gerät und Muskelgruppe stimmen.</p>`;
    $$("[data-i]", box).forEach((b) => b.onclick = () => { i = +b.dataset.i; draw(); });
    $$("[data-p]", box).forEach((b) => b.onclick = () => { asPhoto = !!b.dataset.p; draw(); });
    if (old) $("[data-old]", box).onclick = () => { m.remove(); go("ex:" + x.exists); };
    $("[data-save]", box).onclick = () => { const e = build(); e.id = "c_" + uid(); S.customEx[e.id] = e; m.remove(); save("customEx").then(() => { toast("Übung angelegt"); go("ex:" + e.id); }); };
    $("[data-edit]", box).onclick = () => { exDraft = build(); m.remove(); go("exedit:neu"); };
  };
  draw();
}
