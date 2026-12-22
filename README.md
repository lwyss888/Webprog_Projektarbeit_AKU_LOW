# Passanten Bahnhofstrasse Zürich

Projektarbeit Modul 3050 Webprogrammierung und interaktive Datenvisualisierung
Armin Kukuruzovic und Louis Wyss

## Worum geht es

Unsere Web-App zeigt die Passantenzählungen an der Bahnhofstrasse Zürich (Open Data Stadt Zürich). Das Frontend ist mit React gemacht, das Backend mit FastAPI.

Fokusfrage:
Wo an der Bahnhofstrasse ist der Anstieg der Passantenzahlen am Samstag vor Weihnachten (21.12.2024) im Vergleich zu einem durchschnittlichen November-Samstag 2024 am grössten?

Als Vergleich nehmen wir den Durchschnitt der Samstage 2., 9., 16. und 23. November 2024. Den 30.11. haben wir weggelassen, weil das der Samstag nach dem Black Friday war und dort schon fast so viel los war wie vor Weihnachten.

Ergebnis: Den grössten Anstieg hat die Lintheschergasse mit +40.8 %, danach kommen Nord (+32.0 %), Mitte (+15.5 %) und Süd (+7.0 %).

## Aufbau der App

- Tab "Fokusfrage": Karte mit den vier Standorten, eingefärbt nach dem Anstieg, und ein Balkendiagramm
- Tab "Exploration": Filter für Standort, Jahr, Monat und Gruppe (alle, Erwachsene, Kinder). Dazu ein Liniendiagramm mit den Passanten pro Tag und ein Balkendiagramm mit dem durchschnittlichen Tagesverlauf

Das Backend lädt beim Start den ganzen Datensatz (`Gesamtdatensatz.csv`) mit Pandas. Das Frontend bekommt nur die zusammengefassten Werte über diese Endpunkte:

- `/api/vergleich` – Werte für die Fokusfrage
- `/api/tage` – Passanten pro Tag (Parameter: standort, jahr, monat, gruppe)
- `/api/stunden` – Durchschnitt pro Stunde (gleiche Parameter)
- `/api/spec/{diagramm}` – Diagramm-Spezifikationen aus Altair

Hinweis zu den Daten: Die Lintheschergasse wird erst seit März 2024 gemessen und bei Nord fehlen wegen Bauarbeiten Daten in 2022 und 2023. Die Messungen gehen bis Juli 2025.

## Starten

Man braucht Conda (z. B. Miniforge) und Node.js ab Version 22.

Repo klonen:
```
git clone https://github.com/lwyss888/Webprog_Projektarbeit_AKU_LOW.git
cd Webprog_Projektarbeit_AKU_LOW
```

Backend (Terminal 1):
```
conda env create -f environment.yml
conda activate passanten
cd backend
uvicorn main:app --reload
```
Das Backend läuft dann auf http://localhost:8000 (Doku unter http://localhost:8000/docs).

Frontend (Terminal 2):
```
cd frontend
npm install
npm run dev
```
Die App ist dann unter http://localhost:5173 offen. Das Backend muss gleichzeitig laufen.

`conda env create` und `npm install` braucht es nur beim ersten Mal.

## Hilfsmittel

Wir haben Claude (KI) für Erklärungen und Code-Vorschläge benutzt. Als Grundlage dienten die Unterlagen und Übungen aus dem Modul, vor allem die Vorlage passanten-app-b.