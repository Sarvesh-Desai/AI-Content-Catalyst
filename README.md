# AI Content Catalyst — Week 1 Scaffold

This archive contains a starter scaffold for **Week 1** of the *AI Content Catalyst* project
(project plan: see `AI Content Catalyst.pdf` provided by the user). The scaffold includes a minimal
FastAPI backend, a Vite + React frontend, and helper files to run an end-to-end "hello world"
AI flow without a real API key (a Gemini placeholder is provided).

## What's included
- backend/ : FastAPI app with multiple AI endpoints
  - `/api/health` - Health check endpoint
  - `/api/generate-content` - AI content generation using Google Gemini
  - `/api/generate-image` - AI image generation using Hugging Face Stable Diffusion XL
  - `/api/rewrite-caption` - Caption rewriting with different tones
  - `/api/plans` - Saved content plans management
- backend/trends.txt : small simulated trends file used by prompts
- backend/services/ : Service modules for Gemini and Hugging Face integration
- frontend/ : Vite + React app (MUI) with comprehensive UI
  - Content generation interface
  - Image generation with style selection
  - Content plan history and management
  - Export functionality
- .gitignore, Dockerfile (backend), requirements.txt, package.json (frontend)
- README contains local setup instructions (also below).

## Features
- ✅ AI-powered content generation for social media
- ✅ Realistic thumbnail generation using Stable Diffusion
- ✅ Multiple visual styles (Modern, Realistic, Cartoon, Minimalist)
- ✅ Caption rewriting with different tones
- ✅ Content plan history and save functionality
- ✅ Export plans to CSV
- ✅ Dark/Light theme support
- ✅ Responsive design with Material UI

## Quick local setup (detailed step-by-step included in repo)
1. Backend:
   - Create a Python 3.10+ virtualenv
   - pip install -r backend/requirements.txt
   - Create a `.env` file in `backend/` directory:
     ```env
     GEMINI_API_KEY=your_gemini_key_here
     HUGGING_FACE_KEY=hf_your_huggingface_token_here
     ```
   - cd backend && uvicorn app.main:app --reload --port 8000
   - Test the integration: `python test_huggingface.py`

2. Frontend:
   - cd frontend
   - npm install
   - npm run dev
   - Open http://localhost:5173 and try the Generate button.

3. Testing:
   - Test Hugging Face: `cd backend && python test_huggingface.py`
   - This verifies your API keys are configured correctly

See the `backend/README.md` and `frontend/README.md` inside the archive for full commands and troubleshooting.
