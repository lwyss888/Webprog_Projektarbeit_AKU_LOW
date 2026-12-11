import { useState } from "react";
import { Header } from "./Header";
import { FokusAnsicht } from "./FokusAnsicht";
import { ExplorationAnsicht } from "./ExplorationAnsicht";

import "./App.css";
import "leaflet/dist/leaflet.css";

function App() {
  // Welcher Tab ist aktiv? "fokus" oder "exploration"
  const [tab, setTab] = useState("fokus");

  return (
    <div className="app">
      <Header tab={tab} setTab={setTab} />

      <main className="inhalt">
        {/* Je nach Tab wird die eine oder die andere Ansicht angezeigt */}
        {tab === "fokus" ? <FokusAnsicht /> : <ExplorationAnsicht />}
      </main>
    </div>
  );
}

export default App;