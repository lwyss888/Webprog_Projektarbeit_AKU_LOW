import { useState } from "react";

import { Header } from "./Header";
import { FokusAnsicht } from "./FokusAnsicht";
import { ExplorationAnsicht } from "./ExplorationAnsicht";

import "./App.css";
import "leaflet/dist/leaflet.css";

function App() {
  const [tab, setTab] = useState("fokus");

  return (
    <div className="app">
      <Header tab={tab} setTab={setTab} />

      <main className="inhalt">
        {tab === "fokus" ? <FokusAnsicht /> : <ExplorationAnsicht />}
      </main>
    </div>
  );
}

export default App;