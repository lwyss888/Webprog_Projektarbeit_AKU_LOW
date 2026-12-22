// Tab 2: Exploration – links die Filter, rechts zwei Diagramme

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


const standardFilter = { standort: "329", jahr: "2024", monat: "0", gruppe: "alle" };

export const ExplorationAnsicht = () => {
  const [filter, setFilter] = useState(standardFilter);

  // State für die beiden Diagramme: Specs (Rezepte) und Daten
  const [specTage, setSpecTage] = useState(null);
  const [specStunden, setSpecStunden] = useState(null);
  const [tage, setTage] = useState([]);
  const [stunden, setStunden] = useState([]);

  // State für Fehlermeldungen (null = kein Fehler)
  const [error, setError] = useState(null);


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


  useEffect(() => {
    // Query-Parameter aus den Filtern zusammensetzen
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


  const standortName = STANDORTE.find((s) => s.id === filter.standort).name;
  const monatName = MONATE.find((m) => m.nr === filter.monat).name;
  const gruppeName = GRUPPEN.find((g) => g.wert === filter.gruppe).name;

  return (
    <div className="exploration-raster">
      {/* Spalte 1 (250px): Filter untereinander (Stack wie in Übung 9) */}
      <Stack spacing={2}>
        <Typography variant="h6">Filter</Typography>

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

        <Button variant="outlined" onClick={() => setFilter(standardFilter)}>
          Zurücksetzen
        </Button>

        <p className="hinweis">
          Hinweis zu den Daten: Die Lintheschergasse wird erst seit 13.03.2024 gemessen.
          Bei der Bahnhofstrasse (Nord) fehlen Daten von 14.09.–23.12.2022 und
          03.03.–21.09.2023 (Bauarbeiten). Die Messungen laufen bis Juli 2025.
        </p>
      </Stack>

      {/* Spalte 2 (Rest): Diagramme untereinander */}
      <Stack spacing={3}>
        {error && (
          <p className="fehler">
            Die Daten konnten nicht geladen werden. Läuft das Backend? ({error})
          </p>
        )}

        {!error && tage.length === 0 && (
          <p className="hinweis">
            Für diese Auswahl gibt es keine Messdaten. Bitte einen anderen Standort
            oder Zeitraum wählen.
          </p>
        )}

        {tage.length > 0 && (
          <div>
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