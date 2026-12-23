from typing import Annotated

import altair as alt
import pandas as pd
from fastapi import FastAPI, Query, Response
from fastapi.middleware.cors import CORSMiddleware


# Daten laden und vorbereiten: nur echte Messungen, Zeit in Schweizer Lokalzeit
df = pd.read_csv("Gesamtdatensatz.csv")

df["timestamp"] = pd.to_datetime(df["timestamp"], utc=True)

df = df[df["collection_type"] == "measured"]

lokal = df["timestamp"].dt.tz_convert("Europe/Zurich")
df["datum"] = lokal.dt.strftime("%Y-%m-%d")
df["jahr"] = lokal.dt.year
df["monat"] = lokal.dt.month
df["stunde"] = lokal.dt.hour


# Feste Angaben: Standorte, Gruppen und Tage der Fokusfrage
# (30.11. = Samstag nach Black Friday, bewusst nicht dabei)
STANDORTE = {
    329: "Bahnhofstrasse (Mitte)",
    330: "Bahnhofstrasse (Süd)",
    331: "Bahnhofstrasse (Nord)",
    670: "Lintheschergasse",
}

GRUPPEN = {
    "alle": "pedestrians_count",
    "erwachsene": "adult_pedestrians_count",
    "kinder": "child_pedestrians_count",
}

NOVEMBER_SAMSTAGE = ["2024-11-02", "2024-11-09", "2024-11-16", "2024-11-23"]
WEIHNACHTSSAMSTAG = "2024-12-21"


# App erstellen und CORS für das Frontend (localhost:5173) freigeben
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def als_json(daten):
    return Response(daten.to_json(orient="records"), media_type="application/json")


# Endpunkt: Diagramm-Specs ohne Daten (vergleich, tage oder stunden)
@app.get("/api/spec/{diagramm}")
def spec(diagramm: str):
    if diagramm == "vergleich":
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
        return {}

    return chart.to_dict()


# Endpunkt Fokusfrage: Anstieg je Standort, grösster Anstieg zuerst
@app.get("/api/vergleich")
def vergleich():
    ergebnis = []

    for location_id, name in STANDORTE.items():
        d = df[df["location_id"] == location_id]

        november = d[d["datum"].isin(NOVEMBER_SAMSTAGE)]["pedestrians_count"].sum() / 4

        weihnachten = d[d["datum"] == WEIHNACHTSSAMSTAG]["pedestrians_count"].sum()

        anstieg = (weihnachten / november - 1) * 100

        ergebnis.append(
            {
                "location_id": location_id,
                "name": name,
                "november": round(november),
                "weihnachten": weihnachten,
                "anstieg": round(anstieg, 1),
            }
        )

    tabelle = pd.DataFrame(ergebnis).sort_values("anstieg", ascending=False)
    return als_json(tabelle)


# Exploration: Hilfsfunktion zum Filtern und Endpunkte für Tage und Stunden
def filtern(standort, jahr, monat):
    d = df[(df["location_id"] == standort) & (df["jahr"] == jahr)]
    if monat != 0:  # 0 = ganzes Jahr
        d = d[d["monat"] == monat]
    return d


@app.get("/api/tage")
def tage(
    standort: Annotated[int, Query(title="Standort-ID (329, 330, 331, 670)")] = 329,
    jahr: Annotated[int, Query(title="Jahr", ge=2021, le=2025)] = 2024,
    monat: Annotated[int, Query(title="Monat (0 = ganzes Jahr)", ge=0, le=12)] = 0,
    gruppe: Annotated[str, Query(title="alle, erwachsene oder kinder")] = "alle",
):
    if standort not in STANDORTE or gruppe not in GRUPPEN:
        return []

    spalte = GRUPPEN[gruppe]
    d = filtern(standort, jahr, monat)

    agg = d.groupby("datum", as_index=False)[spalte].sum().rename(columns={spalte: "n"})
    return als_json(agg)


@app.get("/api/stunden")
def stunden(
    standort: Annotated[int, Query(title="Standort-ID (329, 330, 331, 670)")] = 329,
    jahr: Annotated[int, Query(title="Jahr", ge=2021, le=2025)] = 2024,
    monat: Annotated[int, Query(title="Monat (0 = ganzes Jahr)", ge=0, le=12)] = 0,
    gruppe: Annotated[str, Query(title="alle, erwachsene oder kinder")] = "alle",
):
    if standort not in STANDORTE or gruppe not in GRUPPEN:
        return []

    spalte = GRUPPEN[gruppe]
    d = filtern(standort, jahr, monat)

    agg = (
        d.groupby("stunde", as_index=False)[spalte]
        .mean()
        .rename(columns={spalte: "n"})
        .round(1)
    )
    return als_json(agg)
