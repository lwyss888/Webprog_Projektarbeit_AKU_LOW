"""
Backend der Passanten-App (Variante B: Spec und Daten getrennt)
===============================================================

Das Backend stellt zwei Endpunkte bereit:

    /api/spec   Vega-Lite-Spezifikation OHNE Daten (nur ein Platzhalter-Name)
                -> wird vom Frontend nur EINMAL beim Start geladen
    /api/data   Nur die Daten (aggregiert, ca. 24 Zeilen)
                -> wird bei JEDEM Standortwechsel neu geladen

Das Frontend setzt beides zusammen: Es zeichnet den Chart einmal und
ersetzt danach nur noch die Daten unter dem Namen "passanten".

Starten (im Ordner backend/, Umgebung aktiviert):
    python -m uvicorn main:app --reload
"""

import altair as alt  # erzeugt Vega-Lite-Specs (JSON) aus Python
import pandas as pd  # Daten laden, filtern, aggregieren
from fastapi import (
    FastAPI,
    Response,
)  # Web-Framework; Response für eigene JSON-Antworten
from fastapi.middleware.cors import CORSMiddleware


# ---------------------------------------------------------------------------
# Daten laden: EINMAL beim Start des Servers, danach liegen sie im RAM.
# So muss nicht bei jeder Anfrage die 2.4 MB grosse Datei gelesen werden.
# ---------------------------------------------------------------------------
df = pd.read_json("Teildatensatz.json")

# Die Zeitstempel sind in UTC gespeichert. Für "Passanten pro Tagesstunde"
# brauchen wir die Schweizer Lokalzeit, sonst wäre die Spitze um 1-2 h verschoben.
df["stunde"] = df["timestamp"].dt.tz_convert("Europe/Zurich").dt.hour


# ---------------------------------------------------------------------------
# App erstellen
# ---------------------------------------------------------------------------
app = FastAPI()

# CORS: Frontend (localhost:5173) und Backend (localhost:8000) laufen auf
# unterschiedlichen Ports und gelten für den Browser als verschiedene "Origins".
# Ohne diese Freigabe blockiert der Browser die Antworten des Backends.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # nur unser Vite-Frontend darf zugreifen
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Endpunkt 1: Spec OHNE Daten
# ---------------------------------------------------------------------------
@app.get("/api/spec")
def spec():
    # alt.NamedData erzeugt nur einen Platzhalter: {"data": {"name": "passanten"}}.
    # Die eigentlichen Daten setzt später das Frontend unter genau diesem Namen ein.
    chart = (
        alt.Chart(alt.NamedData(name="passanten"))
        .mark_bar()
        .encode(
            # Datentypen MÜSSEN angegeben werden (:O, :Q), weil Altair hier
            # keinen DataFrame sieht und die Typen nicht selbst erkennen kann.
            x=alt.X(
                "stunde:O", title="Stunde"
            ),  # :O = ordinal (0, 1, ..., 23 als Kategorien)
            y=alt.Y(
                "n:Q", title="Ø Passanten pro Stunde"
            ),  # :Q = quantitativ (Zahlenwert)
        )
        .properties(
            width="container",  # Breite des umgebenden HTML-Elements übernehmen
            height=250,  # feste Höhe in Pixel
        )
    )

    # to_dict() gibt die Spec als Python-Dict zurück; FastAPI macht daraus JSON.
    return chart.to_dict()


# ---------------------------------------------------------------------------
# Endpunkt 2: Nur die Daten
# Aufruf z. B.: /api/data?location=Lintheschergasse
# ---------------------------------------------------------------------------
@app.get("/api/data")
def data(location: str = "Bahnhofstrasse (Mitte)"):  # Query-Parameter mit Standardwert
    # 1) Filtern: nur Zeilen des gewählten Standorts
    d = df[df["location_name"] == location]
    print(d.columns)
    # 2) Aggregieren: Mittelwert der Passanten pro Stunde -> 24 Zeilen statt 384.
    #    Die Spalte wird in "n" umbenannt, weil die Spec genau dieses Feld erwartet.
    agg = (
        d.groupby("stunde", as_index=False)["pedestrians_count"]
        .mean()
        .rename(columns={"pedestrians_count": "n"})
        .round(1)  # eine Nachkommastelle reicht für die Darstellung
    )

    # 3) Als JSON zurückgeben, z. B. [{"stunde": 0, "n": 3.8}, {"stunde": 1, "n": 3.3}, ...]
    #    df.to_json() statt "return agg.to_dict(...)", weil pandas dabei NaN -> null
    #    und numpy-Zahlentypen korrekt umwandelt (sonst scheitert FastAPI teilweise).
    return Response(agg.to_json(orient="records"), media_type="application/json")
