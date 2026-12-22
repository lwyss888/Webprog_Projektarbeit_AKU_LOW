// Leaflet-Karte mit den 4 Messstandorten. Jeder Standort wird nach seinem
// Anstieg eingefärbt; ein Klick öffnet ein Popup mit den Zahlen.

import { MapContainer, TileLayer, GeoJSON, Popup } from "react-leaflet";
import standorte from "./data/hystreet_locations.json";

const farbe = (anstieg) => {
  if (anstieg >= 30) return "#b30000";
  if (anstieg >= 20) return "#e34a33";
  if (anstieg >= 10) return "#fc8d59";
  return "#fdbb84";
};


const legende = [
{ wert: 30, text: "≥ 30 %" },
{ wert: 20, text: "≥ 20 %" },
{ wert: 10, text: "≥ 10 %" },
{ wert: 0,  text: "< 10 %" },
];

// Prop "vergleich" kommt aus FokusAnsicht.jsx
export const Karte = ({ vergleich }) => (
  <div>
    <MapContainer
      center={[47.372, 8.539]}  
      zoom={15}
      style={{ height: "500px", width: "100%" }} 
    >
      
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />

      {standorte.features.map((standort) => {
        const werte = vergleich.find((v) => v.location_id === standort.id);

        return (
          <GeoJSON
            key={standort.id}
            data={standort}
            pathOptions={{ color: farbe(werte.anstieg), weight: 8 }}  
          >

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

    <div className="legende">
      <span>Anstieg:</span>
      {legende.map((stufe) => (
        <div key={stufe.wert} className="legende-eintrag">
          <div className="legende-farbe" style={{ backgroundColor: farbe(stufe.wert) }}></div>
          {stufe.text}
        </div>
      ))}
    </div>
  </div>
);