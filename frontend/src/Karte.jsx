// Karte.jsx
// Leaflet-Karte mit den 4 Messstandorten. Jeder Standort wird nach seinem
// Anstieg eingefärbt; ein Klick öffnet ein Popup mit den Zahlen.

import { MapContainer, TileLayer, GeoJSON, Popup } from "react-leaflet";
import standorte from "./data/hystreet_locations.json";

// Farbe je nach Anstieg: je stärker der Anstieg, desto dunkler das Rot
const farbe = (anstieg) => {
  if (anstieg >= 30) return "#b30000";
  if (anstieg >= 20) return "#e34a33";
  if (anstieg >= 10) return "#fc8d59";
  return "#fdbb84";
};

// Prop "vergleich" kommt aus FokusAnsicht.jsx (die Zahlen pro Standort)
export const Karte = ({ vergleich }) => (
  <MapContainer
    center={[47.372, 8.539]}   // Mitte der Bahnhofstrasse [lat, lon]
    zoom={15}
    style={{ height: "500px", width: "100%" }}   // Höhe ist Pflicht, sonst bleibt die Karte unsichtbar
  >
    {/* Hintergrundkarte von OpenStreetMap */}
    <TileLayer
      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    />

    {/* Für jeden der 4 Standorte ein eigenes Polygon zeichnen (wie die CircleMarker in Übung 9) */}
    {standorte.features.map((standort) => {
      // Passende Zahlen zum Polygon suchen: gleiche ID (329, 330, 331, 670)
      const werte = vergleich.find((v) => v.location_id === standort.id);

      return (
        <GeoJSON
          key={standort.id}
          data={standort}
          pathOptions={{ color: farbe(werte.anstieg), weight: 8 }}   // Farbe + dickere Linie
        >
          {/* Popup beim Klick auf den Standort */}
          <Popup>
            <strong>{werte.name}</strong> <br />
            Ø November-Samstag: {werte.november} <br />
            21.12.2024: {werte.weihnachten} <br />
            Anstieg: +{werte.anstieg} %
          </Popup>
        </GeoJSON>
      );
    })}
  </MapContainer>
);