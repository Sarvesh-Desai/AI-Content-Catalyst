import React from 'react';
import { Box, Typography } from '@mui/material';

// Simple test component to verify SVG display
const ImageTest = () => {
  const testSvg = `<svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
    <rect width="400" height="300" fill="#f0f9ff"/>
    <text x="200" y="150" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#333">
      Test Image
    </text>
    <text x="200" y="180" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#666">
      Style: Test
    </text>
    <rect x="50" y="50" width="300" height="200" fill="none" stroke="#007aff" stroke-width="2" stroke-dasharray="5,5"/>
  </svg>`;

  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(testSvg)}`;

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>Image Display Test</Typography>
      <img 
        src={svgDataUrl} 
        alt="Test SVG" 
        style={{ 
          maxWidth: '100%', 
          height: 'auto',
          border: '1px solid #ccc',
          borderRadius: '8px'
        }}
        onLoad={() => console.log('Test image loaded successfully')}
        onError={(e) => console.error('Test image failed to load:', e)}
      />
    </Box>
  );
};

export default ImageTest;

