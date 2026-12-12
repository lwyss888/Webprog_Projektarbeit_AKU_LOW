// FokusAnsicht.jsx
// Tab 1: beantwortet die Fokusfrage mit Karte und Balkendiagramm.
// Aufbau: Frage oben, darunter Karte | Diagramm nebeneinander, unten ein Hinweis.
import Typography from "@mui/material/Typography";
import { Karte } from "./Karte";

export const FokusAnsicht = () => (
  <div>
    {/* Die Fokusfrage als Überschrift */}
    <Typography variant="h6">
      Wo ist der Anstieg der Passantenzahlen am Samstag vor Weihnachten
      (21.12.2024) im Vergleich zu einem durchschnittlichen November-Samstag
      2024 am grössten?
    </Typography>

    {/* Grid mit 2 Spalten (siehe .fokus-raster in App.css) */}
    <div className="fokus-raster">
      {/* Spalte 1: Karte mit den 4 Standorten */}
      <Karte />
      {/* Spalte 2: Balkendiagramm (folgt, sobald das Backend steht) */}
      <div className="platzhalter">Hier kommt das Balkendiagramm hin.</div>
    </div>

    <p className="hinweis">
      Referenz: Durchschnitt der Samstage 2., 9., 16. und 23. November 2024.
      Der 30. November (Samstag nach dem Black Friday) ist nicht enthalten,
      weil er aussergewöhnlich stark besucht war.
    </p>
  </div>
);