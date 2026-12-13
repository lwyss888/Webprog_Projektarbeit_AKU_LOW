"""
Backend der Passanten-App (Projektarbeit Bahnhofstrasse)
========================================================

Lädt beim Start den Gesamtdatensatz in ein Pandas-DataFrame und stellt
über FastAPI folgende Endpunkte bereit:

    /api/spec/{diagramm}   Vega-Lite-Spec OHNE Daten (Variante B wie in der Vorlage)
                           diagramm = vergleich | tage | stunden
    /api/vergleich         Fokusfrage: Weihnachtssamstag vs. Ø November-Samstag je Standort
    /api/tage              Exploration: Passanten pro Tag
    /api/stunden           Exploration: Ø Passanten pro Tagesstunde

Starten (im Ordner backend/, Umgebung aktiviert):
    python -m uvicorn main:app --reload
"""

from typing import Annotated

import altair as alt  # erzeugt Vega-Lite-Specs (JSON) aus Python
import pandas as pd  # Daten laden, filtern, zusammenfassen
from fastapi import FastAPI, Query, Response
from fastapi.middleware.cors import CORSMiddleware


# ---------------------------------------------------------------------------
# Daten laden: EINMAL beim Start, danach liegen sie im Arbeitsspeicher
# ---------------------------------------------------------------------------
df = pd.read_csv("Gesamtdatensatz.csv")

# read_csv liest den Zeitstempel nur als Text → in ein Datum (UTC) umwandeln
df["timestamp"] = pd.to_datetime(df["timestamp"], utc=True)

# Nur echte Messungen behalten. Zeilen ohne Messung (z. B. Lintheschergasse vor
# März 2024 oder Lücken bei Nord) enthalten nur Nullen und würden die Werte verfälschen.
df = df[df["collection_type"] == "measured"]

# Zeitangaben in Schweizer Lokalzeit (die Daten sind in UTC gespeichert)
lokal = df["timestamp"].dt.tz_convert("Europe/Zurich")
df["datum"] = lokal.dt.strftime("%Y-%m-%d")  # z. B. "2024-12-21"
df["jahr"] = lokal.dt.year
df["monat"] = lokal.dt.month
df["stunde"] = lokal.dt.hour


# ---------------------------------------------------------------------------
# Feste Angaben
# ---------------------------------------------------------------------------
# Die 4 Standorte: ID → Name
STANDORTE = {
    329: "Bahnhofstrasse (Mitte)",
    330: "Bahnhofstrasse (Süd)",
    331: "Bahnhofstrasse (Nord)",
    670: "Lintheschergasse",
}

# Welche Spalte zu welcher Gruppe gehört
GRUPPEN = {
    "alle": "pedestrians_count",
    "erwachsene": "adult_pedestrians_count",
    "kinder": "child_pedestrians_count",
}

# Tage für die Fokusfrage (30.11. = Black-Friday-Samstag, bewusst nicht dabei)
NOVEMBER_SAMSTAGE = ["2024-11-02", "2024-11-09", "2024-11-16", "2024-11-23"]
WEIHNACHTSSAMSTAG = "2024-12-21"


# ---------------------------------------------------------------------------
# App erstellen + CORS
# ---------------------------------------------------------------------------
app = FastAPI()

# Frontend (localhost:5173) und Backend (localhost:8000) sind verschiedene
# "Origins". Ohne diese Freigabe blockiert der Browser die Antworten
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# Hilfsfunktion: DataFrame als JSON-Antwort zurückgeben (wie in der Vorlage).
# to_json wandelt Pandas-Zahlen und Datumswerte korrekt in JSON um.
def als_json(daten):
    return Response(daten.to_json(orient="records"), media_type="application/json")


# ---------------------------------------------------------------------------
# Endpunkt 1: Diagramm-Specs ohne Daten
# Aufruf z. B.: /api/spec/tage
# ---------------------------------------------------------------------------
@app.get("/api/spec/{diagramm}")
def spec(diagramm: str):
    """Vega-Lite-Spec ohne Daten. diagramm = vergleich, tage oder stunden."""

    if diagramm == "vergleich":
        # Balkendiagramm: Anstieg in % je Standort (grösster oben)
        chart = (
            alt.Chart(alt.NamedData(name="vergleich"))
            .mark_bar(color="#e34a33")
            .encode(
                x=alt.X("anstieg:Q", title="Anstieg in %"),
                y=alt.Y("name:N", title=None, sort="-x"),
                tooltip=[
                    alt.Tooltip("name:N", title="Standort"),
                    alt.Tooltip("november:Q", title="Ø November-Samstag", format=","),
                    alt.Tooltip("weihnachten:Q", title="21.12.2024", format=","),
                    alt.Tooltip("anstieg:Q", title="Anstieg in %"),
                ],
            )
            .properties(width="container", height=250)
        )

    elif diagramm == "tage":
        # Liniendiagramm: Passanten pro Tag
        chart = (
            alt.Chart(alt.NamedData(name="tage"))
            .mark_line(point=True)
            .encode(
                x=alt.X(
                    "datum:T",
                    title="Datum",
                    axis=alt.Axis(format="%d.%m.", labelAngle=0),
                ),
                y=alt.Y("n:Q", title="Anzahl Personen pro Tag"),
                tooltip=[
                    alt.Tooltip("datum:T", title="Datum", format="%d.%m.%Y"),
                    alt.Tooltip("n:Q", title="Anzahl Personen", format=","),
                ],
            )
            .properties(width="container", height=250)
        )

    elif diagramm == "stunden":
        # Balkendiagramm: Ø Passanten pro Tagesstunde (wie in der Vorlage)
        chart = (
            alt.Chart(alt.NamedData(name="stunden"))
            .mark_bar()
            .encode(
                x=alt.X("stunde:O", title="Stunde"),
                y=alt.Y("n:Q", title="Ø Personen pro Stunde"),
                tooltip=[
                    alt.Tooltip("stunde:O", title="Stunde"),
                    alt.Tooltip("n:Q", title="Ø Personen"),
                ],
            )
            .properties(width="container", height=250)
        )

    else:
        # Unbekannter Name → leere Antwort statt Absturz
        return {}

    return chart.to_dict()


# ---------------------------------------------------------------------------
# Endpunkt 2: Fokusfrage
# Aufruf: /api/vergleich
# ---------------------------------------------------------------------------
@app.get("/api/vergleich")
def vergleich():
    """Weihnachtssamstag 2024 vs. Ø November-Samstag 2024 je Standort, grösster Anstieg zuerst."""
    ergebnis = []

    # Für jeden Standort einzeln rechnen
    for location_id, name in STANDORTE.items():
        # 1) Nur die Zeilen dieses Standorts
        d = df[df["location_id"] == location_id]

        # 2) November: alle Stunden der 4 Samstage zusammenzählen, durch 4 teilen
        november = d[d["datum"].isin(NOVEMBER_SAMSTAGE)]["pedestrians_count"].sum() / 4

        # 3) Weihnachten: alle Stunden des 21.12.2024 zusammenzählen
        weihnachten = d[d["datum"] == WEIHNACHTSSAMSTAG]["pedestrians_count"].sum()

        # 4) Anstieg in Prozent
        anstieg = (weihnachten / november - 1) * 100

        # 5) Eine Zeile ins Ergebnis
        ergebnis.append(
            {
                "location_id": location_id,
                "name": name,
                "november": round(november),
                "weihnachten": weihnachten,
                "anstieg": round(anstieg, 1),
            }
        )

    # Als DataFrame, nach Anstieg sortiert (grösster zuerst) → Frontend nimmt die erste Zeile
    tabelle = pd.DataFrame(ergebnis).sort_values("anstieg", ascending=False)
    return als_json(tabelle)


# ---------------------------------------------------------------------------
# Hilfsfunktion für die Exploration: filtert nach Standort, Jahr und Monat
# ---------------------------------------------------------------------------
def filtern(standort, jahr, monat):
    d = df[(df["location_id"] == standort) & (df["jahr"] == jahr)]
    if monat != 0:  # 0 = ganzes Jahr, sonst nur dieser Monat
        d = d[d["monat"] == monat]
    return d


# ---------------------------------------------------------------------------
# Endpunkt 3: Exploration – Passanten pro Tag
# Aufruf z. B.: /api/tage?standort=329&jahr=2024&monat=12&gruppe=kinder
# ---------------------------------------------------------------------------
@app.get("/api/tage")
def tage(
    standort: Annotated[int, Query(title="Standort-ID (329, 330, 331, 670)")] = 329,
    jahr: Annotated[int, Query(title="Jahr", ge=2021, le=2025)] = 2024,
    monat: Annotated[int, Query(title="Monat (0 = ganzes Jahr)", ge=0, le=12)] = 0,
    gruppe: Annotated[str, Query(title="alle, erwachsene oder kinder")] = "alle",
):
    """Summe der Passanten pro Tag für Standort, Jahr/Monat und Gruppe."""
    # Ungültige Werte abfangen → leere Liste (Frontend zeigt dann "keine Daten")
    if standort not in STANDORTE or gruppe not in GRUPPEN:
        return []

    spalte = GRUPPEN[gruppe]
    d = filtern(standort, jahr, monat)

    # Pro Tag zusammenzählen
    agg = d.groupby("datum", as_index=False)[spalte].sum().rename(columns={spalte: "n"})
    return als_json(agg)


# ---------------------------------------------------------------------------
# Endpunkt 4: Exploration – Ø Passanten pro Tagesstunde
# Aufruf z. B.: /api/stunden?standort=329&jahr=2024&monat=0&gruppe=alle
# ---------------------------------------------------------------------------
@app.get("/api/stunden")
def stunden(
    standort: Annotated[int, Query(title="Standort-ID (329, 330, 331, 670)")] = 329,
    jahr: Annotated[int, Query(title="Jahr", ge=2021, le=2025)] = 2024,
    monat: Annotated[int, Query(title="Monat (0 = ganzes Jahr)", ge=0, le=12)] = 0,
    gruppe: Annotated[str, Query(title="alle, erwachsene oder kinder")] = "alle",
):
    """Durchschnittliche Passanten pro Tagesstunde für Standort, Jahr/Monat und Gruppe."""
    if standort not in STANDORTE or gruppe not in GRUPPEN:
        return []

    spalte = GRUPPEN[gruppe]
    d = filtern(standort, jahr, monat)

    # Mittelwert pro Stunde (0–23) → 24 Zeilen
    agg = (
        d.groupby("stunde", as_index=False)[spalte]
        .mean()
        .rename(columns={spalte: "n"})
        .round(1)
    )
    return als_json(agg)
