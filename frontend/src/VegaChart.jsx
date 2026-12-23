import { useEffect, useRef } from "react";
import embed from "vega-embed";   

export const VegaChart = ({ spec, data, name }) => {
  // Refs: Zeichenfläche, Vega-View und aktuellste Daten (ohne neues Rendern)
  const container = useRef(null);   
  const view = useRef(null);        
  const latest = useRef(data);      
  latest.current = data;            

  // Effekt 1: Chart einmal zeichnen, sobald die Spec da ist
  useEffect(() => {
    if (!spec) return;   
    let result;          

    const startSpec = {
      ...spec,
      datasets: { ...spec.datasets, [name]: latest.current ?? [] },
    };

    embed(container.current, startSpec, { actions: false })   
      .then((res) => {
        result = res;
        view.current = res.view;   
      });

    return () => {
      result?.finalize();
      view.current = null;
    };
  }, [spec, name]);

  // Effekt 2: bei neuen Daten nur die Daten austauschen, nicht neu zeichnen
  useEffect(() => {
    if (view.current && data) {
      view.current
        .data(name, data)   
        .runAsync();        
    }
  }, [data, name]);

  // Leeres div, in das Vega das Diagramm zeichnet
  return <div ref={container} style={{ width: "100%" }} />;
};
