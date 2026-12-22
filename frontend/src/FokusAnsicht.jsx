// Tab 1: beantwortet die Fokusfrage mit Kernaussage, Karte und Balkendiagramm.


import { useState, useEffect } from "react";
import Typography from "@mui/material/Typography";
import { Karte } from "./Karte";
import { VegaChart } from "./VegaChart";

// Basis-URL des FastAPI-Backends
const API = "http://localhost:8000/api";

export const FokusAnsicht = () => {
  const [vergleich, setVergleich] = useState([]);
  const [spec, setSpec] = useState(null);


  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);     


  useEffect(() => {
    fetch(`${API}/vergleich`)
      .then((res) => {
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

  const gewinner = vergleich[0];

  return (
    <div>
      <Typography variant="h6">
        Wo ist der Anstieg der Passantenzahlen am Samstag vor Weihnachten
        (21.12.2024) im Vergleich zu einem durchschnittlichen November-Samstag
        2024 am grössten?
      </Typography>

      <Typography variant="body1" sx={{ marginBottom: 2 }}>
        Antwort: Den grössten Anstieg hat <strong>{gewinner.name}</strong> mit{" "}
        <strong>+{gewinner.anstieg} %</strong>.
      </Typography>

      {/* Grid mit 2 Spalten */}
      <div className="fokus-raster">
        <Karte vergleich={vergleich} />

        <div>
          {spec && <VegaChart spec={spec} data={vergleich} name="vergleich" />}
        </div>
      </div>

      <p className="hinweis">
        Referenz: Durchschnitt der Samstage 2., 9., 16. und 23. November 2024.
        Der 30. November (Samstag nach dem Black Friday) ist nicht enthalten,
        weil er aussergewöhnlich stark besucht war.
      </p>
    </div>
  );
};