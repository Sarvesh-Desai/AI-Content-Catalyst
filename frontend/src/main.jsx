import React, { useState, useMemo, useEffect } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { lightTheme, darkTheme } from "./theme.js";
import "@fontsource/inter/index.css";

 // ✅ Sleek, modern typography

function Root() {
  // 🌓 Load last selected theme from localStorage
  const [mode, setMode] = useState(localStorage.getItem("themeMode") || "light");

  // 🧠 Choose theme based on mode
  const theme = useMemo(() => (mode === "light" ? lightTheme : darkTheme), [mode]);

  // 💾 Persist mode
  useEffect(() => {
    localStorage.setItem("themeMode", mode);
  }, [mode]);

  // 🌗 Toggle light/dark mode
  const toggleTheme = () => setMode((prev) => (prev === "light" ? "dark" : "light"));

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App toggleTheme={toggleTheme} mode={mode} />
    </ThemeProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
