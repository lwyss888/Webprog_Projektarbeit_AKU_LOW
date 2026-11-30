// App.jsx
// =============================================================================
// Hauptkomponente der Passanten-App (Variante B).
//
// - Dropdown: Auswahl des Standorts (State `ort`)
// - Spec:  wird EINMAL beim Start vom Backend geholt   -> /api/spec
// - Daten: werden bei JEDEM Standortwechsel neu geholt -> /api/data?location=...
// - VegaChart: zeichnet die Spec einmal und tauscht danach nur die Daten
// =============================================================================

import { useEffect, useState } from "react";
import { VegaChart } from "./VegaChart";

// Basis-URL des FastAPI-Backends (läuft mit uvicorn auf Port 8000)
const API = "http://localhost:8000/api";

// Standorte im Datensatz. Bewusst fest eingetragen, um das Beispiel minimal zu halten.
// Nächster Schritt wäre ein Endpunkt /api/locations, der diese Liste liefert.
const ORTE = [
  "Bahnhofstrasse (Nord)",
  "Bahnhofstrasse (Mitte)",
  "Bahnhofstrasse (Süd)",
  "Lintheschergasse",
];

export default function App() {
  // State: Ändert sich einer dieser Werte, rendert React die Komponente neu.
  const [ort, setOrt] = useState(ORTE[1]);   // aktuell gewählter Standort
  const [spec, setSpec] = useState(null);    // Vega-Lite-Spec (null = noch nicht geladen)
  const [rows, setRows] = useState(null);    // Daten für den Chart (null = noch nicht geladen)

  // ---------------------------------------------------------------------------
  // Spec laden: leere Abhängigkeitsliste [] -> läuft nur EINMAL beim Start.
  // ---------------------------------------------------------------------------
  useEffect(() => {
    fetch(`${API}/spec`)
      .then((res) => res.json())    // Antwort als JSON lesen
      .then((res) => setSpec(res))  // in State speichern -> VegaChart zeichnet
      .catch((err) => console.error("Spec konnte nicht geladen werden:", err));
  }, []);

  // ---------------------------------------------------------------------------
  // Daten laden: Abhängigkeitsliste [ort] -> läuft beim Start und bei jedem
  // Standortwechsel. encodeURIComponent ist nötig, weil die Namen Leerzeichen,
  // Klammern und Umlaute enthalten, z. B. "Bahnhofstrasse (Süd)".
  // ---------------------------------------------------------------------------
  useEffect(() => {
    fetch(`${API}/data?location=${encodeURIComponent(ort)}`)
      .then((res) => res.json())
      .then((res) => setRows(res))  // neue Daten -> VegaChart tauscht nur die Daten
      .catch((err) => console.error("Daten konnten nicht geladen werden:", err));
  }, [ort]);

  return (
    <div style={{ padding: 20 }}>
      {/* Dropdown: Auswahl ändert den State `ort` und löst damit das Laden neuer Daten aus */}
      <select value={ort} onChange={(e) => setOrt(e.target.value)}>
        {ORTE.map((o) => (
          <option key={o}>{o}</option>   // key: eindeutige ID pro Listenelement (React-Pflicht)
        ))}
      </select>

      {/* Titel kommt aus React, weil die Spec fix ist und keinen wechselnden Titel kennt */}
      <h3>{ort}</h3>

      {/* Chart erst anzeigen, wenn Spec UND Daten geladen sind (verhindert einen leeren Chart).
          name muss mit alt.NamedData(name="passanten") im Backend übereinstimmen */}
      {spec && rows && <VegaChart spec={spec} data={rows} name="passanten" />}
    </div>
  );
}
