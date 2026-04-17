// src/components/HashtagList.jsx
import React from "react";
import { Grid, Chip, Typography, Button } from "@mui/material";

export default function HashtagList({ hashtags = {}, onCopy }) {
  if (!hashtags) return null;
  return (
    <div>
      {Object.entries(hashtags).map(([group, tags]) => (
        <div key={group} style={{ marginBottom: 8 }}>
          <Typography variant="subtitle2">{group.toUpperCase()}</Typography>
          <Grid container spacing={1} alignItems="center">
            <Grid item xs>
              {tags.map((t) => (
                <Chip key={t} label={t} size="small" sx={{ m: 0.3 }} />
              ))}
            </Grid>
            <Grid item>
              <Button size="small" onClick={() => onCopy && onCopy(tags.join(" "))}>
                Copy
              </Button>
            </Grid>
          </Grid>
        </div>
      ))}
    </div>
  );
}
