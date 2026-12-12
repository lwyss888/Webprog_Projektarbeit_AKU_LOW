// FokusAnsicht.jsx
// Tab 1: beantwortet die Fokusfrage mit Kernaussage, Karte und Balkendiagramm.
// Die Zahlen und das Diagramm-Rezept (Spec) kommen vom Backend.

import { useState, useEffect } from "react";
import Typography from "@mui/material/Typography";
import { Karte } from "./Karte";
import { VegaChart } from "./VegaChart";

// Basis-URL des FastAPI-Backends
const API = "http://localhost:8000/api";

export const FokusAnsicht = () => {
  // State: Zahlen pro Standort (am Anfang leer), Diagramm-Spec (null = noch nicht geladen)
  const [vergleich, setVergleich] = useState([]);
  const [spec, setSpec] = useState(null);

  // State für Feedback an die Nutzenden (wie swisstopo-Demo)
  const [loading, setLoading] = useState(true);   // true = Daten werden noch geladen
  const [error, setError] = useState(null);       // null = kein Fehler, sonst Fehlermeldung

  // ---------------------------------------------------------------------------
  // Zahlen vom Backend holen – leere Abhängigkeitsliste [] = nur EINMAL beim Start
  // ---------------------------------------------------------------------------
  useEffect(() => {
    fetch(`${API}/vergleich`)
      .then((res) => {
        // HTTP-Fehler (z. B. 404) landen nicht automatisch im catch → selbst prüfen
        if (!res.ok) {
          throw new Error(`HTTP-Fehler ${res.status}`);
        }
        return res.json();
      })
      .then((daten) => {
        setVergleich(daten);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // ---------------------------------------------------------------------------
  // Diagramm-Spec (Rezept ohne Daten) vom Backend holen – ebenfalls nur einmal
  // ---------------------------------------------------------------------------
  useEffect(() => {
    fetch(`${API}/spec/vergleich`)
      .then((res) => res.json())
      .then((daten) => setSpec(daten))
      .catch((err) => console.error("Spec konnte nicht geladen werden:", err));
  }, []);

  // Solange geladen wird oder ein Fehler auftrat: nur eine Meldung anzeigen
  if (loading) {
    return <p>Daten werden geladen …</p>;
  }
  if (error) {
    return (
      <p className="fehler">
        Die Daten konnten nicht geladen werden. Läuft das Backend? ({error})
      </p>
    );
  }

  // Das Backend liefert die Liste sortiert (grösster Anstieg zuerst) → erster Eintrag = Antwort
  const gewinner = vergleich[0];

  return (
    // Äusserer Behälter: Eine Komponente muss genau EIN Element zurückgeben
    <div>
      {/* Die Fokusfrage als Überschrift */}
      <Typography variant="h6">
        Wo ist der Anstieg der Passantenzahlen am Samstag vor Weihnachten
        (21.12.2024) im Vergleich zu einem durchschnittlichen November-Samstag
        2024 am grössten?
      </Typography>

      {/* Kernaussage: die Antwort auf die Frage, direkt aus den Daten */}
      <Typography variant="body1" sx={{ marginBottom: 2 }}>
        Antwort: Den grössten Anstieg hat <strong>{gewinner.name}</strong> mit{" "}
        <strong>+{gewinner.anstieg} %</strong>.
      </Typography>

      {/* Grid mit 2 Spalten (siehe .fokus-raster in App.css) */}
      <div className="fokus-raster">
        {/* Spalte 1: Karte – bekommt die Zahlen als Prop */}
        <Karte vergleich={vergleich} />

        {/* Spalte 2: Balkendiagramm – erst anzeigen, wenn die Spec da ist.
            name muss mit alt.NamedData(name="vergleich") im Backend übereinstimmen */}
        <div>
          {spec && <VegaChart spec={spec} data={vergleich} name="vergleich" />}
        </div>
      </div>

      {/* Erklärung, welche Tage als Referenz verwendet wurden */}
      <p className="hinweis">
        Referenz: Durchschnitt der Samstage 2., 9., 16. und 23. November 2024.
        Der 30. November (Samstag nach dem Black Friday) ist nicht enthalten,
        weil er aussergewöhnlich stark besucht war.
      </p>
    </div>
  );
};