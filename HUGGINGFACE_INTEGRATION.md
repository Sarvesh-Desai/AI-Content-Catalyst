# Hugging Face Integration Guide

## Summary of Changes

The AI Content Catalyst project has been updated to use **Hugging Face's Stable Diffusion XL** for realistic image generation instead of schematic SVG placeholders.

### Backend Changes

1. **New Service**: `backend/services/huggingface_service.py`
   - Implements Hugging Face Inference API integration
   - Uses `stabilityai/stable-diffusion-xl-base-1.0` model
   - Supports 4 visual styles: Modern, Realistic, Cartoon, Minimalist
   - Returns base64-encoded PNG images

2. **Updated Endpoint**: `backend/app/main.py`
   - `/api/generate-image` now uses Hugging Face
   - Simplified response structure
   - Better error handling

3. **Configuration**:
   - Uses `HUGGING_FACE_KEY` environment variable
   - Loads from `.env` file via python-dotenv

### Frontend Changes

1. **Updated Image Display** (`frontend/src/App.jsx`):
   - Now displays actual PNG images from Stable Diffusion
   - Simplified image display logic (no more SVG fallbacks)
   - Download button saves PNG files

2. **User Experience**:
   - "Generate Visual" button triggers Hugging Face API
   - Shows loading state during generation
   - Displays high-quality, realistic thumbnails

## Setup Instructions

### 1. Get Hugging Face API Token

1. Visit https://huggingface.co/settings/tokens
2. Click "New token"
3. Name it (e.g., "AI Content Catalyst")
4. Select "Read" permission
5. Copy the token (starts with `hf_...`)

### 2. Configure Environment

Create a `.env` file in the `backend/` directory:

```env
GEMINI_API_KEY=your_gemini_key_here
HUGGING_FACE_KEY=hf_your_huggingface_token_here
```

**Important**: Add `backend/.env` to your `.gitignore` to keep keys secure!

### 3. Test the Integration

Run the test script to verify your setup:

```bash
cd backend
python test_huggingface.py
```

Expected output:
```
✅ Found HUGGING_FACE_KEY
✅ Connection test passed!
✅ Image generated successfully!
🎉 Hugging Face integration is working correctly!
```

### 4. Start the Application

**Backend**:
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

**Frontend**:
```bash
cd frontend
npm run dev
```

Visit http://localhost:5173 and test the "Generate Visual" feature.

## API Usage

### Request
```http
POST http://localhost:8000/api/generate-image
Content-Type: application/json

{
  "idea": "Create engaging social media content about productivity tips",
  "style": "modern"
}
```

### Response
```json
{
  "ok": true,
  "image": "iVBORw0KGgoAAAANSUhEUgAA...",
  "style": "modern",
  "idea": "Create engaging social media content about productivity tips"
}
```

### Supported Styles

- `"modern"` - Modern, sleek, contemporary, professional
- `"realistic"` - Photorealistic, high-quality, detailed
- `"cartoon"` - Cartoon style, colorful, playful
- `"minimalist"` - Minimalist, clean, simple, modern design

## Troubleshooting

### "Invalid Hugging Face API key"
- Check that your `HUGGING_FACE_KEY` is correct in the `.env` file
- Make sure there are no extra spaces or quotes
- The token should start with `hf_`

### "Model is loading"
- Hugging Face models may take a few seconds to load
- Wait 10-15 seconds and try again
- The first request after deployment can take longer

### "Rate limit exceeded"
- You've made too many requests too quickly
- Wait a few minutes before trying again
- Hugging Face free tier has rate limits

### "Connection error"
- Check your internet connection
- Firewall may be blocking requests to `api-inference.huggingface.co`
- Try again after a few minutes

### Image not displaying in frontend
- Check browser console for errors
- Verify the base64 image data is being returned
- Try regenerating the image with a different style

## What Changed from Before

| Before | After |
|--------|-------|
| Generated SVG placeholders | Generates realistic PNG images |
| Manual SVG creation | AI-powered Stable Diffusion |
| No real image generation | Professional-quality thumbnails |
| Style-based emoji/icons | Style-enhanced AI prompts |

## Next Steps

### Optional Enhancements

1. **Caching**: Cache generated images to avoid duplicate API calls
2. **Progress Bar**: Show progress during long generations
3. **Batch Generation**: Generate multiple images at once
4. **Custom Dimensions**: Allow users to specify image size
5. **Alternative Models**: Add support for other Stable Diffusion variants

### Rate Limiting Notes

Hugging Face's free tier includes rate limits:
- Basic accounts: ~30 requests per hour
- Team/Pro accounts: Higher limits available

Consider implementing:
- Client-side caching (already implemented in frontend)
- Server-side caching
- Progressive generation with status updates

## Model Details

**Model**: `stabilityai/stable-diffusion-xl-base-1.0`
- High-resolution image generation (1024x1024 default)
- Photorealistic and artistic styles
- Fast inference via Hugging Face Inference API
- No local GPU required

## Support

If you encounter issues:
1. Run the test script: `python backend/test_huggingface.py`
2. Check backend logs for detailed error messages
3. Verify API keys are set correctly
4. Check Hugging Face model status: https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0

