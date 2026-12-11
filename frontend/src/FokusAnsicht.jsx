import Typography from "@mui/material/Typography";
import { Karte } from "./Karte";

export const FokusAnsicht = () => (
  <div>
    <Typography variant="h6">
      Wo ist der Anstieg der Passantenzahlen am Samstag vor Weihnachten
      (21.12.2024) im Vergleich zu einem durchschnittlichen November-Samstag
      2024 am grössten?
    </Typography>

    <div className="fokus-raster">
      <Karte />
      <div className="platzhalter">Hier kommt das Balkendiagramm hin.</div>
    </div>

    <p className="hinweis">
      Referenz: Durchschnitt der Samstage 2., 9., 16. und 23. November 2024.
      Der 30. November (Samstag nach dem Black Friday) ist nicht enthalten,
      weil er aussergewöhnlich stark besucht war.
    </p>
  </div>
);