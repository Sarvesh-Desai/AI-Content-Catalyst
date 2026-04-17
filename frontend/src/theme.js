// src/theme.js
import { createTheme } from "@mui/material/styles";

const baseTheme = {
  typography: {
    fontFamily: `"Inter", "Roboto", "Helvetica", "Arial", sans-serif`,
    h4: { fontWeight: 700 },
    body1: { fontSize: "1rem", lineHeight: 1.6 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: "0 4px 14px rgba(0,0,0,0.05)",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: "6px 16px",
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: { borderRadius: 10 },
      },
    },
  },
};

// 🌞 Light mode
export const lightTheme = createTheme({
  ...baseTheme,
  palette: {
    mode: "light",
    background: { default: "#f9fafb", paper: "#ffffff" },
    primary: { main: "#1a73e8" },
    secondary: { main: "#ff4081" },
    text: { primary: "#111827", secondary: "#4b5563" },
  },
});

// 🌚 Dark mode
export const darkTheme = createTheme({
  ...baseTheme,
  palette: {
    mode: "dark",
    background: { default: "#0d1117", paper: "#161b22" },
    primary: { main: "#58a6ff" },
    secondary: { main: "#f78166" },
    text: { primary: "#e6edf3", secondary: "#8b949e" },
  },
});
