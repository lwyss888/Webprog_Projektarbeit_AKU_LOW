// ExplorationAnsicht.jsx
// Tab 2: Exploration – links die Filter, rechts zwei Diagramme (siehe .exploration-raster in App.css).
// Bei jeder Filteränderung werden neue Daten vom Backend geholt; die Diagramme tauschen nur die Daten aus.

import { useState, useEffect } from "react";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { VegaChart } from "./VegaChart";

// Basis-URL des FastAPI-Backends
const API = "http://localhost:8000/api";

// Auswahlmöglichkeiten für die Dropdowns
const STANDORTE = [
  { id: "329", name: "Bahnhofstrasse (Mitte)" },
  { id: "330", name: "Bahnhofstrasse (Süd)" },
  { id: "331", name: "Bahnhofstrasse (Nord)" },
  { id: "670", name: "Lintheschergasse" },
];
const JAHRE = ["2021", "2022", "2023", "2024", "2025"];
const MONATE = [
  { nr: "0", name: "ganzes Jahr" },
  { nr: "1", name: "Januar" },   { nr: "2", name: "Februar" },  { nr: "3", name: "März" },
  { nr: "4", name: "April" },    { nr: "5", name: "Mai" },      { nr: "6", name: "Juni" },
  { nr: "7", name: "Juli" },     { nr: "8", name: "August" },   { nr: "9", name: "September" },
  { nr: "10", name: "Oktober" }, { nr: "11", name: "November" }, { nr: "12", name: "Dezember" },
];
const GRUPPEN = [
  { wert: "alle", name: "Alle Passanten" },
  { wert: "erwachsene", name: "Erwachsene" },
  { wert: "kinder", name: "Kinder" },
];

// Startwerte der Filter – auch für den Zurücksetzen-Knopf (wie "leereAdresse" in Übung 7)
const standardFilter = { standort: "329", jahr: "2024", monat: "0", gruppe: "alle" };

export const ExplorationAnsicht = () => {
  // EIN State-Objekt für alle Filter (Object-State wie in Übung 7)
  const [filter, setFilter] = useState(standardFilter);

  // State für die beiden Diagramme: Specs (Rezepte) und Daten
  const [specTage, setSpecTage] = useState(null);
  const [specStunden, setSpecStunden] = useState(null);
  const [tage, setTage] = useState([]);
  const [stunden, setStunden] = useState([]);

  // State für Fehlermeldungen (null = kein Fehler)
  const [error, setError] = useState(null);

  // ---------------------------------------------------------------------------
  // Specs EINMAL beim Start laden (leere Abhängigkeitsliste)
  // ---------------------------------------------------------------------------
  useEffect(() => {
    fetch(`${API}/spec/tage`)
      .then((res) => res.json())
      .then((daten) => setSpecTage(daten))
      .catch((err) => setError(err.message));

    fetch(`${API}/spec/stunden`)
      .then((res) => res.json())
      .then((daten) => setSpecStunden(daten))
      .catch((err) => setError(err.message));
  }, []);

  // ---------------------------------------------------------------------------
  // Daten bei JEDER Filteränderung neu laden (filter in der Abhängigkeitsliste)
  // ---------------------------------------------------------------------------
  useEffect(() => {
    // Query-Parameter aus den Filtern zusammensetzen (Template String)
    const parameter = `standort=${filter.standort}&jahr=${filter.jahr}&monat=${filter.monat}&gruppe=${filter.gruppe}`;

    fetch(`${API}/tage?${parameter}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP-Fehler ${res.status}`);
        }
        return res.json();
      })
      .then((daten) => setTage(daten))
      .catch((err) => setError(err.message));

    fetch(`${API}/stunden?${parameter}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP-Fehler ${res.status}`);
        }
        return res.json();
      })
      .then((daten) => setStunden(daten))
      .catch((err) => setError(err.message));
  }, [filter]);

  // Name des gewählten Standorts für die Überschriften suchen
  const standortName = STANDORTE.find((s) => s.id === filter.standort).name;
  const monatName = MONATE.find((m) => m.nr === filter.monat).name;
  const gruppeName = GRUPPEN.find((g) => g.wert === filter.gruppe).name;

  return (
    <div className="exploration-raster">
      {/* Spalte 1 (250px): Filter untereinander (Stack wie in Übung 9) */}
      <Stack spacing={2}>
        <Typography variant="h6">Filter</Typography>

        {/* Standort: Spread-Operator kopiert alle Filter, ändert nur "standort" */}
        <TextField
          select
          label="Standort"
          value={filter.standort}
          onChange={(e) => setFilter({ ...filter, standort: e.target.value })}
        >
          {STANDORTE.map((s) => (
            <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
          ))}
        </TextField>

        {/* Jahr */}
        <TextField
          select
          label="Jahr"
          value={filter.jahr}
          onChange={(e) => setFilter({ ...filter, jahr: e.target.value })}
        >
          {JAHRE.map((j) => (
            <MenuItem key={j} value={j}>{j}</MenuItem>
          ))}
        </TextField>

        {/* Monat */}
        <TextField
          select
          label="Monat"
          value={filter.monat}
          onChange={(e) => setFilter({ ...filter, monat: e.target.value })}
        >
          {MONATE.map((m) => (
            <MenuItem key={m.nr} value={m.nr}>{m.name}</MenuItem>
          ))}
        </TextField>

        {/* Gruppe */}
        <TextField
          select
          label="Gruppe"
          value={filter.gruppe}
          onChange={(e) => setFilter({ ...filter, gruppe: e.target.value })}
        >
          {GRUPPEN.map((g) => (
            <MenuItem key={g.wert} value={g.wert}>{g.name}</MenuItem>
          ))}
        </TextField>

        {/* Zurücksetzen: alle Filter wieder auf die Startwerte */}
        <Button variant="outlined" onClick={() => setFilter(standardFilter)}>
          Zurücksetzen
        </Button>

        {/* Hinweis auf Datenlücken */}
        <p className="hinweis">
          Hinweis zu den Daten: Die Lintheschergasse wird erst seit 13.03.2024 gemessen.
          Bei der Bahnhofstrasse (Nord) fehlen Daten von 14.09.–23.12.2022 und
          03.03.–21.09.2023 (Bauarbeiten). Die Messungen laufen bis Juli 2025.
        </p>
      </Stack>

      {/* Spalte 2 (Rest): Diagramme untereinander */}
      <Stack spacing={3}>
        {/* Fehlermeldung, falls das Backend nicht erreichbar ist */}
        {error && (
          <p className="fehler">
            Die Daten konnten nicht geladen werden. Läuft das Backend? ({error})
          </p>
        )}

        {/* Keine Daten für diese Auswahl (z. B. Lintheschergasse vor 2024) */}
        {!error && tage.length === 0 && (
          <p className="hinweis">
            Für diese Auswahl gibt es keine Messdaten. Bitte einen anderen Standort
            oder Zeitraum wählen.
          </p>
        )}

        {/* Diagramme nur anzeigen, wenn Spec UND Daten da sind */}
        {tage.length > 0 && (
          <div>
            {/* Überschrift zeigt die aktuelle Auswahl (Zustand sichtbar machen) */}
            <Typography variant="subtitle1">
              Passanten pro Tag – {standortName}, {monatName} {filter.jahr}, {gruppeName}
            </Typography>
            {specTage && <VegaChart spec={specTage} data={tage} name="tage" />}
          </div>
        )}

        {stunden.length > 0 && (
          <div>
            <Typography variant="subtitle1">
              Durchschnittlicher Tagesverlauf – {standortName}, {monatName} {filter.jahr}, {gruppeName}
            </Typography>
            {specStunden && <VegaChart spec={specStunden} data={stunden} name="stunden" />}
          </div>
        )}
      </Stack>
    </div>
  );
};