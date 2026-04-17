# Backend — AI Content Catalyst

This backend is a FastAPI app that provides:
- GET /api/health -> health check
- POST /api/generate-content -> AI content generation using Google Gemini
- POST /api/generate-image -> AI image generation using Hugging Face Stable Diffusion
- POST /api/rewrite-caption -> caption rewriting with different tones
- GET /api/plans -> retrieve saved content plans
- POST /api/save-plan -> save a content plan

## Setup (local)
1. Python 3.10+ recommended.
2. Create virtualenv and activate:
   ```bash
   python -m venv .venv
   source .venv/bin/activate   # macOS / Linux
   .venv\Scripts\activate       # Windows PowerShell
   ```

3. Install requirements:
   ```bash
   pip install -r requirements.txt
   ```

4. Create a `.env` file in the `backend/` directory with your API keys:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   HUGGING_FACE_KEY=hf_your_huggingface_token_here
   ```

   To get API keys:
   - **Gemini API Key**: Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - **Hugging Face Token**: Visit [Hugging Face Settings](https://huggingface.co/settings/tokens)
     - Create a token with "Read" permissions
     - Copy the token (starts with `hf_...`)

5. Run the server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

6. Try health check:
   ```bash
   curl http://localhost:8000/api/health
   ```

## API Endpoints

### POST /api/generate-image
Generates images using Hugging Face's Stable Diffusion XL model.

**Request Body:**
```json
{
  "idea": "Your content idea here",
  "style": "modern"  // Options: "modern", "realistic", "cartoon", "minimalist"
}
```

**Response:**
```json
{
  "ok": true,
  "image": "<base64_encoded_image>",
  "style": "modern",
  "idea": "Your content idea here"
}
```

## Environment Variables
Create a `.env` file in the `backend/` directory:
- `GEMINI_API_KEY`: Your Google Gemini API key
- `HUGGING_FACE_KEY`: Your Hugging Face API token

**Note**: Add `.env` to `.gitignore` to keep your keys secure!
