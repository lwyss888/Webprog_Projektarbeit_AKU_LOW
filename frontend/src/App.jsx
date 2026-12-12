// App.jsx ist die Hauptkomponente und enthält das Grundlayout (Header + Inhalt)

import { useState } from "react";

// eigene Komponenten 
import { Header } from "./Header";
import { FokusAnsicht } from "./FokusAnsicht";
import { ExplorationAnsicht } from "./ExplorationAnsicht";

import "./App.css";
import "leaflet/dist/leaflet.css";

function App() {
  // Welcher Tab ist aktiv? "fokus" oder "exploration" (default auf "fokus")
  const [tab, setTab] = useState("fokus");

  return (
    // Grid mit 2 Zeilen (siehe App.css): Zeile 1 = Header, Zeile 2 = Inhalt
    <div className="app">
      <Header tab={tab} setTab={setTab} />

      <main className="inhalt">
        {/* Ternärer Operator: je nach Tab die passende Ansicht anzeigen. */}
        {tab === "fokus" ? <FokusAnsicht /> : <ExplorationAnsicht />}
      </main>
    </div>
  );
}

export default App;