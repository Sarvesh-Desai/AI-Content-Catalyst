// src/components/TitleCard.jsx
import React from "react";
import { Typography } from "@mui/material";

export default function TitleCard({ title }) {
  if (!title) return null;
  return (
    <div>
      <Typography variant="h5" gutterBottom>{title}</Typography>
    </div>
  );
}
