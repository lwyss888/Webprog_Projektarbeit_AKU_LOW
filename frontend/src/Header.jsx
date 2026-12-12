import Typography from "@mui/material/Typography";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";

export const Header = ({ tab, setTab }) => (
  <header className="header">
    {/* Titel der App */}
    <Typography variant="h5" sx={{ color: "#1565c0" }}>
      Passanten Bahnhofstrasse Zürich
    </Typography>

    {/* Tab ist wie ein Button / Tabs: value = welcher Tab markiert ist (kommt aus dem State in App),
        onChange = was beim Klick passiert (neuen Tab in den State schreiben) */}
    <Tabs value={tab} onChange={(event, newValue) => setTab(newValue)}>
      <Tab label="Fokusfrage" value="fokus" />
      <Tab label="Exploration" value="exploration" />
    </Tabs>
  </header>
);