import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import standorte from "./data/hystreet_locations.json";

export const Karte = () => (
  <MapContainer
    center={[47.372, 8.539]}   // Mitte der Bahnhofstrasse (lat, lon)
    zoom={15}
    style={{ height: "500px", width: "100%" }}
  >
    <TileLayer
      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    />

    {/* Die 4 Messstandorte als Polygone */}
    <GeoJSON data={standorte} />
  </MapContainer>
);