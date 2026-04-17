// src/components/ResultCard.jsx
import React from "react";
import { Card, CardContent, Typography, Divider, Button } from "@mui/material";
import TitleCard from "./TitleCard";
import HashtagList from "./HashtagList";

export default function ResultCard({ plan, onCopy }) {
  if (!plan) return null;
  return (
    <Card sx={{ mt: 4 }}>
      <CardContent>
        <TitleCard title={plan.title} />
        <Typography variant="subtitle1">🎯 Hook Suggestion</Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>{plan.hook_suggestion}</Typography>
        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle1">📽 Content Structure</Typography>
        <Typography variant="body2" sx={{ whiteSpace: "pre-line", mb: 2 }}>
          {plan.content_structure}
        </Typography>
        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle1">💬 Caption</Typography>
        <Typography variant="body1" sx={{ mb: 1 }}>{plan.caption}</Typography>
        <Button size="small" onClick={() => onCopy && onCopy(plan.caption)}>Copy Caption</Button>
        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle1">🏷 Hashtags</Typography>
        <HashtagList hashtags={plan.hashtags} onCopy={onCopy} />
      </CardContent>
    </Card>
  );
}
