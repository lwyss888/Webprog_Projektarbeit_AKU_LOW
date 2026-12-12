// ExplorationAnsicht.jsx
// Tab 2: Exploration – links die Filter, rechts die Diagramme (siehe .exploration-raster in App.css).
// Die gewählten Filter werden später ans Backend geschickt, das die passenden Daten liefert.

import { useState } from "react";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

// Auswahlmöglichkeiten für die Dropdowns
const STANDORTE = [
  { id: "329", name: "Bahnhofstrasse (Mitte)" },
  { id: "330", name: "Bahnhofstrasse (Süd)" },
  { id: "331", name: "Bahnhofstrasse (Nord)" },
  { id: "670", name: "Lintheschergasse" },
];
const JAHRE = ["2021", "2022", "2023", "2024", "2025"];
const MONATE = [
  { nr: "alle", name: "ganzes Jahr" },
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

// Startwerte der Filter – auch für den Zurücksetzen-Knopf 
const standardFilter = { standort: "329", jahr: "2024", monat: "alle", gruppe: "alle" };

export const ExplorationAnsicht = () => {
  // EIN State-Objekt für alle Filter (Object-State wie in Übung 7)
  const [filter, setFilter] = useState(standardFilter);

  return (
    <div className="exploration-raster">
      {/* Spalte 1 (250px): Filter untereinander (Stack) */}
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

      {/* Spalte 2 (Rest): Diagramme */}
      <div className="platzhalter">
        Hier kommen die Diagramme hin.
        {/* Zum Testen: zeigt die aktuell gewählten Filter an (später entfernen) */}
        <p>Gewählte Filter: {filter.standort} / {filter.jahr} / {filter.monat} / {filter.gruppe}</p>
      </div>
    </div>
  );
};