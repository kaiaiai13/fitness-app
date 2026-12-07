/* FitPlan – Strichcode scannen, Nährwerte kostenlos aus Open Food Facts (openfoodfacts.org).
   Scanner: ZXing (js/vendor/zxing.min.js, Apache-2.0), wird erst beim ersten Scan geladen. */
let _zx = null;
function loadZX() {
  if (window.ZXing) return Promise.resolve();
  if (_zx) return _zx;
  _zx = new Promise((res, rej) => { const s = document.createElement("script"); s.src = "js/vendor/zxing.min.js"; s.onload = res; s.onerror = () => { _zx = null; rej(new Error("zxing")); }; document.head.appendChild(s); });
  return _zx;
}
function zxReader() {
  const F = ZXing.BarcodeFormat, hints = new Map();
  hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E]);
  hints.set(ZXing.DecodeHintType.TRY_HARDER, true);
  return new ZXing.BrowserMultiFormatReader(hints, 300);
}

/* Scan-Fenster: Live-Kamera, alternativ Foto vom Strichcode oder Nummer eintippen */
function scanSheet(onCode) {
  let reader = null, done = false;
  const m = sheet(`<h2 style="margin-top:0">Strichcode scannen</h2>
   <div style="position:relative;background:#000;border-radius:12px;overflow:hidden;aspect-ratio:4/3"><video id="cam" playsinline muted autoplay style="width:100%;height:100%;object-fit:cover"></video>
    <div style="position:absolute;left:10%;right:10%;top:42%;height:16%;border:2px solid #fff;border-radius:8px;box-shadow:0 0 0 999px #0005"></div></div>
   <p class="small" id="st">Halte den Strichcode der Packung in den Rahmen.</p>
   <label class="btn sec wide" style="display:flex;justify-content:center;align-items:center">📷 Foto vom Strichcode wählen<input type="file" accept="image/*" id="ph" hidden></label>
   <label class="f">Oder Nummer unter dem Strichcode eintippen</label><div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px"><input id="ean" inputmode="numeric" placeholder="z. B. 4006040005009"><button class="btn small" id="go">Suchen</button></div>
   <button class="btn sec wide" data-close style="margin-top:12px">Abbrechen</button>`);
  const stop = () => { if (reader) { try { reader.reset(); } catch (e) {} reader = null; } };
  const finish = (code) => { if (done) return; done = true; stop(); m.remove(); onCode(String(code).trim()); };
  const watch = setInterval(() => { if (!document.body.contains(m)) { clearInterval(watch); stop(); } }, 400);
  const st = (t) => { $("#st", m).textContent = t; };
  loadZX().then(() => {
    if (done || !document.body.contains(m)) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return st("Kamera hier nicht verfügbar. Nimm ein Foto oder tippe die Nummer ein.");
    reader = zxReader();
    reader.decodeFromConstraints({ video: { facingMode: { ideal: "environment" } } }, $("#cam", m), (res) => { if (res) { if (navigator.vibrate) navigator.vibrate(60); finish(res.getText()); } })
      .catch(() => st("Kein Kamerazugriff. Erlaube die Kamera oder nimm ein Foto bzw. tippe die Nummer ein."));
  }).catch(() => st("Scanner konnte nicht geladen werden. Tippe die Nummer ein."));
  $("#ph", m).onchange = async (e) => {
    const file = e.target.files[0]; if (!file) return; st("Lese Strichcode …");
    try { await loadZX(); const url = await smallImage(file); const res = await zxReader().decodeFromImageUrl(url); finish(res.getText()); }
    catch (err) { st("Kein Strichcode auf dem Foto erkannt. Bitte näher und scharf fotografieren oder die Nummer eintippen."); }
  };
  $("#go", m).onclick = () => { const v = $("#ean", m).value.replace(/\D/g, ""); if (v.length < 8) return toast("Bitte die ganze Nummer eintippen"); finish(v); };
}

/* große iPhone-Fotos verkleinern, damit das Erkennen schnell geht */
function smallImage(file, max = 1400) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.9)); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("bild")); };
    img.src = url;
  });
}

/* Produkt bei Open Food Facts nachschlagen → Werte pro 100 g */
async function offLookup(code) {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_de,generic_name_de,brands,nutriments,serving_quantity,quantity`;
  const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 12000);
  let res; try { res = await fetch(url, { signal: ctrl.signal }); } finally { clearTimeout(t); }
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("http " + res.status);
  const d = await res.json(); if (!d || d.status !== 1 || !d.product) return null;
  const p = d.product, n = p.nutriments || {}, v = (k) => { const x = parseFloat(n[k]); return isFinite(x) ? Math.round(x * 10) / 10 : null; };
  let kcal = v("energy-kcal_100g"); if (kcal == null && v("energy_100g") != null) kcal = Math.round(v("energy_100g") / 4.184);
  const name = (p.product_name_de || p.product_name || p.generic_name_de || "").trim(), brand = (p.brands || "").split(",")[0].trim();
  const ml = /\bml\b|\bl\b|liter/i.test(p.quantity || "") && n["energy-kcal_100ml"] != null;
  return { name: brand && name && !name.toLowerCase().includes(brand.toLowerCase()) ? `${name} (${brand})` : name || brand,
    k: kcal, p: v("proteins_100g"), c: v("carbohydrates_100g"), f: v("fat_100g"), fi: v("fiber_100g"), ml,
    unitGrams: parseFloat(p.serving_quantity) > 0 ? Math.round(parseFloat(p.serving_quantity)) : 0 };
}
const foodByEan = (code) => Object.keys(S.customFoods).find((k) => S.customFoods[k].ean === code);

/* Tagebuch: scannen → (bekannt? direkt Menge wählen) → sonst nachschlagen, prüfen, merken → Menge wählen */
function scanToDiary(meal) {
  scanSheet(async (code) => {
    const known = foodByEan(code);
    if (known) return amountSheet({ type: "f", ref: known, meal });
    const pre = await lookupWithToast(code);
    newFoodSheet(pre && pre.name || "", (fk) => amountSheet({ type: "f", ref: fk, meal }), pre || { ean: code, missing: true });
  });
}
async function lookupWithToast(code) {
  toast("Suche Produkt …");
  try { const r = await offLookup(code); if (r) { r.ean = code; return r; } toast("Produkt nicht in Open Food Facts. Bitte Werte selbst eintragen."); }
  catch (e) { toast(navigator.onLine ? "Open Food Facts antwortet nicht. Bitte später nochmal oder Werte eintragen." : "Keine Internetverbindung. Werte bitte selbst eintragen."); }
  return null;
}
/* Formular „Neues Lebensmittel“: Werte per Scan füllen */
function fillFoodForm(m, pre) {
  if (!pre) return;
  if (pre.ean) m.dataset.ean = pre.ean;
  m.dataset.ml = pre.ml ? "1" : "";
  if (pre.name && !$("#fn", m).value.trim()) $("#fn", m).value = pre.name;
  $$("[data-n]", m).forEach((el) => { const x = pre[el.dataset.n]; if (x != null) el.value = de(x, 1); });
  if (pre.unitGrams > 0) { $("#pg", m).value = pre.unitGrams; $("#pu", m).value = "Portion"; }
  const info = $("#ai", m);
  if (info) info.innerHTML = pre.missing ? `<p class="small">Strichcode ${esc(pre.ean)} ist noch nicht bekannt. Trag die Werte von der Packung ein, beim nächsten Scan erkennt die App das Produkt.</p>`
    : `<p class="small" style="color:var(--prot)">Werte aus Open Food Facts${pre.ml ? " (pro 100 ml)" : ""}. Bitte kurz mit der Packung vergleichen und den Namen nach Wunsch ändern.</p>`;
}
function scanIntoForm(m) {
  scanSheet(async (code) => { const pre = await lookupWithToast(code); fillFoodForm(m, pre || { ean: code, missing: true }); });
}
