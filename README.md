# Passanten Bahnhofstrasse Zürich

Projektarbeit im Modul **3050 Webprogrammierung und interaktive Datenvisualisierung** (FHNW Geomatik, HS 2026)
Team: Armin Kukuruzovic und Louis Wyss

Eine Web-App (React-Frontend und FastAPI-Backend), mit der die Passantenzählungen an der Zürcher Bahnhofstrasse untersucht werden können.

---

## Fokusfrage

> **Wo an der Bahnhofstrasse ist der Anstieg der Passantenzahlen am Samstag vor Weihnachten (21.12.2024) im Vergleich zu einem durchschnittlichen November-Samstag 2024 am grössten?**

**Antwort:** Den grössten Anstieg hat die **Lintheschergasse** mit **+40.8 %**.

| Standort | Ø November-Samstag | 21.12.2024 | Anstieg |
|---|---:|---:|---:|
| Lintheschergasse | 27'018 | 38'042 | +40.8 % |
| Bahnhofstrasse (Nord) | 56'034 | 73'966 | +32.0 % |
| Bahnhofstrasse (Mitte) | 65'264 | 75'361 | +15.5 % |
| Bahnhofstrasse (Süd) | 31'911 | 34'159 | +7.0 % |

**Referenz:** Als Referenz dient der Durchschnitt der Samstage 2., 9., 16. und 23. November 2024, jeweils die Summe aller 24 Stunden.
Der **30.11.2024 ist bewusst ausgeschlossen**: Das ist der Samstag nach dem Black Friday, und an Mitte und Nord war er fast so stark besucht wie der 21.12. Mit diesem Tag wäre der Durchschnitt kein „normaler“ November-Samstag mehr.

---

## Funktionen

**Tab „Fokusfrage“**
- Karte (Leaflet) mit den vier Messstandorten, eingefärbt nach Anstieg in Prozent, mit Legende
- Popup pro Standort mit Ø November-Samstag, Wert vom 21.12.2024 und Anstieg
- Balkendiagramm (Vega-Lite) mit dem Anstieg pro Standort, sortiert, mit Tooltip
- Lade- und Fehleranzeige, falls das Backend nicht erreichbar ist

**Tab „Exploration“**
- Filter: Standort, Jahr, Monat (oder ganzes Jahr), Gruppe (alle / Erwachsene / Kinder)
- Liniendiagramm: Anzahl Personen pro Tag (Summe der 24 Stunden)
- Balkendiagramm: durchschnittlicher Tagesverlauf (Mittelwert pro Stunde über alle Tage der Auswahl)
- Überschriften zeigen die aktuelle Auswahl; Hinweis, wenn für eine Auswahl keine Messdaten vorhanden sind
- Knopf „Zurücksetzen“

---

## Daten

- **Quelle:** Open Data Stadt Zürich, Passantenfrequenzen an der Bahnhofstrasse (Laserscanner von hystreet.com)
- **Datei:** `backend/Gesamtdatensatz.csv` (134'440 Zeilen, 38 Spalten)
- **Aufbau:** Eine Zeile entspricht einer Stunde an einem Standort (4 Standorte × 33'610 Stunden, Ende September 2021 bis Ende Juli 2025)
- **Verwendete Spalten:** `timestamp`, `location_id`, `pedestrians_count`, `adult_pedestrians_count`, `child_pedestrians_count`, `collection_type`
- **Standorte (Geometrie):** `frontend/src/data/hystreet_locations.json` (GeoJSON, `id` = `location_id`)

**Aufbereitung im Backend**
- Zeitstempel sind in UTC und werden in Schweizer Zeit (`Europe/Zurich`) umgerechnet.
- Es werden nur Zeilen mit `collection_type == "measured"` verwendet, also echte Messungen.
- Der Wert bei Stunde 12 bedeutet die Personen, die zwischen 12:00 und 12:59 Uhr gezählt wurden.

**Bekannte Datenlücken**
- Die Lintheschergasse wird erst seit dem 13.03.2024 gemessen.
- Bei der Bahnhofstrasse (Nord) fehlen Daten vom 14.09.–23.12.2022 und 03.03.–21.09.2023 (Bauarbeiten). Im Liniendiagramm wird die Linie über solche Lücken hinweg gezogen; die Punkte zeigen, wo echte Messwerte liegen.
- Die Messungen enden im Juli 2025.

---

## Installation und Start

### Voraussetzungen
- [Miniforge / Conda](https://github.com/conda-forge/miniforge)
- [Node.js](https://nodejs.org/) ab Version 22 (getestet mit v24)

### 1. Repository klonen
```bash
git clone https://github.com/lwyss888/Webprog_Projektarbeit_AKU_LOW.git
cd Webprog_Projektarbeit_AKU_LOW
```

### 2. Backend starten (Terminal 1)
```bash
conda env create -f environment.yml   # nur beim ersten Mal
conda activate passanten
cd backend
uvicorn main:app --reload
```
Das Backend läuft auf http://localhost:8000. Die automatische API-Dokumentation ist unter http://localhost:8000/docs.

### 3. Frontend starten (Terminal 2)
```bash
cd frontend
npm install      # nur beim ersten Mal
npm run dev
```
Die App ist unter **http://localhost:5173** erreichbar.

> Wichtig: Beide Terminals müssen gleichzeitig laufen. Ohne Backend zeigt das Frontend eine Fehlermeldung.

---

## API-Endpunkte

Alle Endpunkte liefern JSON. Basis-URL: `http://localhost:8000/api`

| Endpunkt | Parameter | Beschreibung |
|---|---|---|
| `GET /api/vergleich` | – | Pro Standort: Ø November-Samstag, Wert vom 21.12.2024 und Anstieg in %, absteigend sortiert |
| `GET /api/tage` | `standort`, `jahr`, `monat`, `gruppe` | Anzahl Personen pro Tag (Summe der Stunden) |
| `GET /api/stunden` | `standort`, `jahr`, `monat`, `gruppe` | Durchschnittliche Anzahl Personen pro Stunde (0–23) |
| `GET /api/spec/{diagramm}` | `diagramm` = `vergleich`, `tage` oder `stunden` | Vega-Lite-Spezifikation (mit Altair erstellt), ohne Daten |

**Query-Parameter** (`/api/tage` und `/api/stunden`)

| Parameter | Werte | Standard |
|---|---|---|
| `standort` | 329 (Mitte), 330 (Süd), 331 (Nord), 670 (Lintheschergasse) | 329 |
| `jahr` | 2021–2025 | 2024 |
| `monat` | 0 = ganzes Jahr, 1–12 = Monat | 0 |
| `gruppe` | `alle`, `erwachsene`, `kinder` | `alle` |

Beispiel: `http://localhost:8000/api/tage?standort=670&jahr=2024&monat=12&gruppe=kinder`

Ungültige Werte für `jahr` oder `monat` geben den Fehler 422 zurück (Validierung mit FastAPI). Ein unbekannter Standort oder eine unbekannte Gruppe gibt eine leere Liste zurück.

---

## Projektstruktur

```
Webprog_Projektarbeit_AKU_LOW/
├── environment.yml            # Conda-Umgebung "passanten" (Python, FastAPI, Pandas, Altair)
├── README.md
├── backend/
│   ├── main.py                # FastAPI: Daten laden, aufbereiten, Endpunkte, Specs
│   └── Gesamtdatensatz.csv    # Passantenzählungen (stündlich)
└── frontend/                  # Vite + React
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx            # Grundlayout, State für den aktiven Tab
        ├── App.css            # Layout (CSS Grid / Flexbox)
        ├── Header.jsx         # Titel und Tabs
        ├── FokusAnsicht.jsx   # Tab 1: Fokusfrage (lädt /vergleich)
        ├── Karte.jsx          # Leaflet-Karte mit Einfärbung, Popups, Legende
        ├── ExplorationAnsicht.jsx  # Tab 2: Filter und zwei Diagramme
        ├── VegaChart.jsx      # Vega-Diagramm (aus der Unterrichtsvorlage)
        └── data/
            └── hystreet_locations.json  # Standorte als GeoJSON
```

---

## Technologien

| Bereich | Technologie |
|---|---|
| Frontend | React (Vite), MUI, Leaflet / React-Leaflet, Vega-Lite / vega-embed |
| Backend | Python 3.12, FastAPI, Uvicorn, Pandas, Altair |
| Umgebung | Conda (`environment.yml`), npm |

---

## Hilfsmittel

Bei der Umsetzung wurde KI-Unterstützung (Claude) zur Erklärung von Konzepten und für Code-Vorschläge verwendet. Der Code wurde von uns nachvollzogen, getestet und angepasst. Grundlage waren die Unterrichtsunterlagen und Übungen des Moduls, insbesondere die Vorlage `passanten-app-b`.
