# FitPlan – Training & Mealprep

Offline nutzbare Web-App (PWA) fürs iPhone: Trainingspläne (Push, Pull, Beine, Ganzkörper, Hotel) mit zufälliger, sinnvoller Übungsauswahl, Gewichts-Tracking, Rezepte mit Portionsrechner, Einkaufsliste und Nährwerten.

- Alle persönlichen Daten liegen nur auf dem Gerät (IndexedDB). Backup über den Tab „Backup“.
- Läuft über GitHub Pages, keine Server, kein Konto nötig.

## Aufbau
- `index.html`, `app.css`, `js/app.js` – die App
- `js/geraet.js` – Gerät fotografieren, Übung automatisch anlegen (Google Gemini mit eigenem Gratis-Schlüssel, nur auf dem Gerät gespeichert)
- `js/data-training.js` – Übungen, Pläne und Übungsgrafiken (erzeugt mit `tools/gen_ex.py`)
- `js/data-food.js` – Nährwerte pro 100 g
- `js/data-recipes.js` – die 10 Mealprep-Gerichte
- `sw.js` – Offline-Cache. **Bei jeder Änderung `CACHE`-Version erhöhen**, sonst sieht das iPhone die neue Version nicht.

## Übungen ergänzen
Neue Übungen und die Zuordnung zu Muskelgruppen (`mg`) stehen in `tools/muskeln.py`, neue Figuren in `tools/extra3.py`.

## Übungen/Grafiken neu erzeugen
`tools/` nutzt den Figuren-Generator aus dem Projektordner (`trainingsplan/generator`):
`python3 tools/gen_ex.py js/data-training.js`
