// FokusAnsicht.jsx
// Tab 1: beantwortet die Fokusfrage mit Kernaussage, Karte und Balkendiagramm.
// Aufbau: Frage + Antwort oben, darunter Karte | Diagramm nebeneinander, unten ein Hinweis.

import Typography from "@mui/material/Typography";
import { Karte } from "./Karte";

// VORÜBERGEHEND fest eingetragen (Auswertung Gesamtdatensatz).
// Wird später durch eine Anfrage ans Backend ersetzt (/api/vergleich).
// Die Liste ist nach Anstieg sortiert: grösster Anstieg zuerst.
// november = Ø der Samstage 2./9./16./23.11.2024, weihnachten = 21.12.2024, anstieg in %
const vergleich = [
  { location_id: 670, name: "Lintheschergasse",       november: 27018, weihnachten: 38042, anstieg: 40.8 },
  { location_id: 331, name: "Bahnhofstrasse (Nord)",  november: 56034, weihnachten: 73966, anstieg: 32.0 },
  { location_id: 329, name: "Bahnhofstrasse (Mitte)", november: 65264, weihnachten: 75361, anstieg: 15.5 },
  { location_id: 330, name: "Bahnhofstrasse (Süd)",   november: 31911, weihnachten: 34159, anstieg: 7.0 },
];

export const FokusAnsicht = () => {
  // Die Liste ist sortiert (grösster Anstieg zuerst) → der erste Eintrag ist die Antwort.
  // Später sortiert das Backend die Daten, bevor es sie schickt.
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

        {/* Spalte 2: Balkendiagramm (folgt, sobald das Backend steht) */}
        <div className="platzhalter">Hier kommt das Balkendiagramm hin.</div>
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