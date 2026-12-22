import Typography from "@mui/material/Typography";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";

export const Header = ({ tab, setTab }) => (
  <header className="header">
    <Typography variant="h5" sx={{ color: "#1565c0" }}>
      Passanten Bahnhofstrasse Zürich
    </Typography>

    <Tabs value={tab} onChange={(event, newValue) => setTab(newValue)}>
      <Tab label="Fokusfrage" value="fokus" />
      <Tab label="Exploration" value="exploration" />
    </Tabs>
  </header>
);