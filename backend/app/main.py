 # backend/app/main.py

import os
from dotenv import load_dotenv

# ✅ Load environment variables early
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV_PATH = os.path.join(BASE_DIR, ".env")
load_dotenv(ENV_PATH)
print("🔍 Debug env file contents:")
with open(ENV_PATH, "r") as f:
    print(f.read())

print("✅ Loaded .env from:", ENV_PATH)

from fastapi import FastAPI, HTTPException, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import json, threading, time, base64, tempfile
import requests
from moviepy.editor import VideoFileClip, AudioClip
import numpy as np

# ✅ Import your services AFTER env is loaded
from services.gemini_service import generate_content, generate_image_description
from services.huggingface_service import generate_image_with_huggingface
from services.video_service import generate_video_reel


# ------------------------------------------------------------
# ✅ App setup
# ------------------------------------------------------------
app = FastAPI(title="AI Content Catalyst – Week 4")

# ✅ Allow frontend (React/Vite)
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://your-vercel-app.vercel.app",  # (add your deployed URL later)
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------------------------------------------------
# ✅ Health endpoint
# ------------------------------------------------------------
@app.get("/api/health")
def health():
    return {"status": "ok", "message": "Backend is up"}


# ------------------------------------------------------------
# ✅ Models
# ------------------------------------------------------------
class GenerateRequest(BaseModel):
    idea: str
    format: str
    audience: str
    tone: str


class SavePlanRequest(BaseModel):
    idea: str
    format: str
    audience: str
    tone: str
    plan: dict


class RewriteRequest(BaseModel):
    caption: str
    style: str  # e.g. "funnier", "professional", "add_emojis"


class GenerateImageRequest(BaseModel):
    idea: str
    style: str = "modern"  # "realistic", "cartoon", "minimalist", "modern"


class GenerateReelRequest(BaseModel):
    image_base64: Optional[str] = None
    idea: Optional[str] = None
    duration: int = 8
    style: str = "cinematic"
    hook_text: Optional[str] = None


# ------------------------------------------------------------
# ✅ Generate content
# ------------------------------------------------------------
@app.post("/api/generate-content")
def generate_content_api(req: GenerateRequest):
    trends_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "trends.txt")
    if not os.path.exists(trends_path):
        raise HTTPException(status_code=500, detail=f"trends.txt not found at {trends_path}")

    with open(trends_path, "r", encoding="utf-8") as f:
        trends = f.read().strip()

    prompt = f"""
You are "AI Content Catalyst", an expert social media strategist.

Current Trends:
{trends}

User Request:
- Idea: {req.idea}
- Format: {req.format}
- Target Audience: {req.audience}
- Tone: {req.tone}

Generate a detailed content plan **in JSON only** with this structure:

{{
  "title": "A catchy, SEO-friendly title",
  "hook_suggestion": "Detailed hook with line breaks:\\n\\n🎬 Visual Hook: [specific visual description]\\n\\n💡 Text Overlay: [exact text]\\n\\n⚡ Timing: [timing details]",
  "content_structure": "Detailed structure with line breaks:\\n\\n📋 Content Flow:\\n\\n1️⃣ HOOK (0-3 seconds):\\n   • [specific detail]\\n   • [specific detail]\\n\\n2️⃣ MAIN CONTENT (10-15 seconds):\\n   • [specific detail]\\n   • [specific detail]\\n\\n3️⃣ CALL TO ACTION (2-3 seconds):\\n   • [specific detail]\\n   • [specific detail]",
  "caption": "Engaging caption with line breaks:\\n\\n🎯 [main message]\\n\\n💡 Pro tip: [specific tip]\\n\\n🚀 [call to action]\\n\\n[hashtags]",
  "hashtags": {{
     "broad": ["#tag1", "#tag2"],
     "niche": ["#tag3", "#tag4"],
     "trending": ["#tag5", "#tag6"]
  }}
}}

IMPORTANT: Use \\n for line breaks in JSON strings. Make content detailed and multi-line.
Output valid JSON only.
"""

    # Try to use Gemini API first, fallback to enhanced template if needed
    try:
        from services.gemini_service import generate_content
        print("Using Gemini API for content generation...")
        raw_response = generate_content(prompt)
    except Exception as e:
        print(f"Gemini API failed: {e}, using enhanced fallback...")
        raw_response = f"""{{
  "title": "{req.idea[:50]} - AI Generated Content Plan",
  "hook_suggestion": "🎬 Visual Hook: Start with a dynamic, eye-catching moment that immediately grabs attention.\\n\\n💡 Text Overlay: '{req.idea[:40]}...'\\n\\n⚡ Timing: First 3 seconds are crucial for retention",
  "content_structure": "📋 Content Flow Structure:\\n\\n1️⃣ HOOK (0-3 seconds):\\n   • Immediate visual impact\\n   • Compelling question or statement\\n   • Quick text overlay\\n\\n2️⃣ MAIN CONTENT (10-15 seconds):\\n   • Core message delivery\\n   • Visual storytelling\\n   • Key points with transitions\\n\\n3️⃣ CALL TO ACTION (2-3 seconds):\\n   • Clear next step\\n   • Engagement prompt\\n   • Brand reinforcement",
  "caption": "🎯 {req.idea[:80]}\\n\\n💡 Pro tip: {req.tone} tone works perfectly for {req.audience}\\n\\n🚀 Ready to create amazing content?\\n\\n#content #socialmedia #viral #trending #{req.format.lower().replace(' ', '')} #{req.audience.lower().replace(' ', '')}",
  "hashtags": {{
    "broad": ["#content", "#socialmedia", "#viral", "#trending"],
    "niche": ["#{req.format.lower().replace(' ', '')}", "#{req.audience.lower().replace(' ', '')}", "#{req.tone.lower()}"],
    "trending": ["#fyp", "#explore", "#viral", "#trending"]
  }}
}}"""

    cleaned = raw_response.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        start, end = cleaned.find("{"), cleaned.rfind("}")
        if start != -1 and end != -1:
            cleaned = cleaned[start:end + 1]

    try:
        parsed = json.loads(cleaned)
    except Exception:
        parsed = {"error": "Failed to parse AI output", "raw": raw_response}

    return {"ok": True, "plan": parsed}


# ------------------------------------------------------------
# ✅ Persistence for plans
# ------------------------------------------------------------
PLANS_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "saved_plans.json")
PLANS_LOCK = threading.Lock()


def _ensure_plans_file():
    if not os.path.exists(PLANS_FILE):
        with open(PLANS_FILE, "w", encoding="utf-8") as f:
            json.dump([], f)


def append_plan(entry: dict):
    _ensure_plans_file()
    with PLANS_LOCK:
        with open(PLANS_FILE, "r+", encoding="utf-8") as f:
            try:
                data = json.load(f)
            except Exception:
                data = []
            data.insert(0, entry)
            data = data[:50]
            f.seek(0)
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.truncate()


def read_plans():
    _ensure_plans_file()
    with open(PLANS_FILE, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except Exception:
            return []


@app.post("/api/save-plan")
def save_plan(req: SavePlanRequest):
    entry = {
        "idea": req.idea,
        "format": req.format,
        "audience": req.audience,
        "tone": req.tone,
        "plan": req.plan,
        "saved_at": int(time.time())
    }
    try:
        append_plan(entry)
        return {"ok": True, "saved": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/plans")
def get_plans():
    try:
        data = read_plans()
        return {"ok": True, "plans": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ------------------------------------------------------------
# ✅ Tone Shifter Endpoint (Week 4)
# ------------------------------------------------------------
@app.post("/api/rewrite-caption")
def rewrite_caption(req: RewriteRequest):
    """
    Rewrite the given caption with a different tone/style.
    """
    style_prompts = {
        "funnier": 'Rewrite the following caption to be funnier and more playful, keeping it short and punchy: "{caption}"',
        "professional": 'Rewrite the following caption to sound more professional and business-friendly: "{caption}"',
        "add_emojis": 'Rewrite the following caption with relevant emojis added naturally: "{caption}"'
    }

    style = req.style if req.style in style_prompts else "professional"
    user_prompt = style_prompts[style].format(caption=req.caption)

    try:
        raw_response = generate_content(user_prompt)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API error: {e}")

    cleaned = raw_response.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        cleaned = cleaned.replace("json", "").strip()

    return {"ok": True, "rewritten_caption": cleaned}


# ------------------------------------------------------------
# ✅ AI Image Generator Endpoint using Hugging Face Stable Diffusion
# ------------------------------------------------------------
@app.post("/api/generate-image")
def generate_image(req: GenerateImageRequest):
    """
    Generate a thumbnail or storyboard image based on content idea using Hugging Face Stable Diffusion.
    """
    if not req.idea or not req.idea.strip():
        raise HTTPException(status_code=400, detail="Idea is required")
    
    try:
        # Use Hugging Face to generate the image
        result = generate_image_with_huggingface(req.idea, req.style)
        
        if not result or "image" not in result:
            raise HTTPException(status_code=500, detail="Failed to generate image data")
        
        return {
            "ok": True,
            "image": result["image"],
            "style": req.style,
            "idea": req.idea
        }
        
    except ValueError as e:
        # Missing API key or configuration error
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image generation error: {str(e)}")


# ------------------------------------------------------------
# ✅ AI Video Reel Generator Endpoint using Stable Video Diffusion
# ------------------------------------------------------------
@app.post("/api/generate-reel")
async def generate_reel(
    image: Optional[UploadFile] = File(None),
    image_base64: Optional[str] = Form(None),
    idea: Optional[str] = Form(None),
    duration: int = Form(8),
    style: str = Form("cinematic"),
    hook_text: Optional[str] = Form(None),
    audio: Optional[str] = Form("none")  # options: none, music, tts
):
    """
    Generate a short vertical video reel (6-12s) from an uploaded or base64 image
    using Hugging Face Stable Video Diffusion img2vid model.
    
    Args:
        image: Uploaded image file (multipart/form-data, optional)
        image_base64: Base64 encoded image (optional)
        idea: Optional content idea description
        duration: Video duration in seconds (6-12, default 8)
        style: Video style (e.g., "cinematic", "dynamic", "smooth")
        hook_text: Optional hook text overlay description
    
    Returns:
        JSON with video base64, filename, and metadata
    """
    # Validate that at least one image source is provided
    if not image and not image_base64:
        raise HTTPException(
            status_code=400,
            detail="No image provided. Please upload an image file or provide image_base64."
        )
    
    # Validate duration range
    if duration < 6 or duration > 12:
        raise HTTPException(
            status_code=400,
            detail="Duration must be between 6 and 12 seconds."
        )
    
    try:
        # Read image file if provided
        image_bytes = None
        if image:
            image_bytes = await image.read()
            
            # Validate file size (max 10MB)
            if len(image_bytes) > 10 * 1024 * 1024:
                raise HTTPException(
                    status_code=400,
                    detail="Image file too large. Maximum size is 10MB."
                )
        
        # Generate the video reel
        result = generate_video_reel(
            image_file_bytes=image_bytes,
            image_base64=image_base64,
            idea=idea,
            duration=duration,
            style=style,
            hook_text=hook_text
        )
        
        if not result:
            raise HTTPException(
                status_code=500,
                detail="Failed to generate video reel"
            )

        # Fetch or prepare video bytes
        final_video_b64 = None
        final_filename = result.get("filename", "reel.mp4")
        computed_resolution = None
        computed_fps = None

        # If service returned a direct base64 video
        if "video" in result and isinstance(result["video"], str):
            final_video_b64 = result["video"]
        # If service returned a URL, download and convert to base64
        elif "video_url" in result and isinstance(result["video_url"], str):
            try:
                resp = requests.get(result["video_url"], timeout=60)
                if resp.status_code != 200:
                    raise HTTPException(status_code=502, detail=f"Failed to download generated video (status {resp.status_code})")
                raw_bytes = resp.content
                final_video_b64 = base64.b64encode(raw_bytes).decode("utf-8")

                # Probe resolution and fps
                with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as vf_probe:
                    vf_probe.write(raw_bytes)
                    probe_path = vf_probe.name
                try:
                    clip_probe = VideoFileClip(probe_path)
                    computed_resolution = f"{clip_probe.w}x{clip_probe.h}"
                    computed_fps = int(clip_probe.fps) if clip_probe.fps else None
                    clip_probe.close()
                except Exception:
                    computed_resolution = None
                    computed_fps = None
            except HTTPException:
                raise
            except Exception as dl_e:
                raise HTTPException(status_code=500, detail=f"Failed to retrieve generated video: {str(dl_e)}")
        else:
            raise HTTPException(status_code=500, detail="Unexpected video generation response format")
        
        # Optionally mux audio with video

        if audio and audio.lower() != "none":
            if audio.lower() == "tts":
                # Not implemented in this project setup
                raise HTTPException(
                    status_code=501,
                    detail="TTS audio is not supported yet. Use 'background music' or 'no audio'."
                )

            if audio.lower() == "music":
                try:
                    # Write current MP4 to a temp file
                    raw_bytes = base64.b64decode(final_video_b64) 
                    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as vf:
                        vf.write(raw_bytes)
                        video_path = vf.name

                    # Load video and create a simple background music track
                    clip = VideoFileClip(video_path)
                    clip_duration = clip.duration or float(duration)

                    def tone(t):
                        # Gentle layered tones, low volume
                        return (
                            0.02 * np.sin(2 * np.pi * 220 * t)
                            + 0.015 * np.sin(2 * np.pi * 440 * t)
                            + 0.01 * np.sin(2 * np.pi * 330 * t)
                        )

                    audio_clip = AudioClip(tone, duration=clip_duration, fps=44100)
                    clip_with_audio = clip.set_audio(audio_clip)

                    # Write out final video with audio
                    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as out:
                        output_path = out.name

                    clip_with_audio.write_videofile(
                        output_path,
                        codec="libx264",
                        audio_codec="aac",
                        preset="medium",
                        verbose=False,
                        logger=None
                    )

                    with open(output_path, "rb") as f:
                        final_bytes = f.read()
                    final_video_b64 = base64.b64encode(final_bytes).decode("utf-8")
                    final_filename = final_filename.replace(".mp4", "_music.mp4")

                except Exception as mux_e:
                    raise HTTPException(status_code=500, detail=f"Audio mux failed: {str(mux_e)}")

        # Generate caption and hashtags via Gemini
        caption_text = None
        hashtags_list = []
        try:
            gen_prompt = (
                "You are an expert social media copywriter. Given the following context, "
                "write a concise, engaging video caption (max 280 chars) and suggest 5-10 relevant hashtags.\n\n"
                f"Idea: {idea or 'N/A'}\n"
                f"Style: {style}\n"
                f"Duration: {duration}s\n"
                f"Hook text: {hook_text or 'N/A'}\n\n"
                "Respond in valid JSON with keys: caption (string), hashtags (array of strings)."
            )
            raw = generate_content(gen_prompt)
            cleaned = raw.strip()
            if cleaned.startswith("```"):
                cleaned = cleaned.strip("`")
                cleaned = cleaned.replace("json", "").strip()
                start, end = cleaned.find("{"), cleaned.rfind("}")
                if start != -1 and end != -1:
                    cleaned = cleaned[start:end+1]
            parsed = json.loads(cleaned)
            caption_text = parsed.get("caption") if isinstance(parsed, dict) else None
            hashtags_list = parsed.get("hashtags") if isinstance(parsed, dict) else []
            if not isinstance(hashtags_list, list):
                hashtags_list = []
        except Exception:
            # Fallbacks
            caption_text = caption_text or (
                f"{idea or 'AI-generated vertical reel'} • {style.capitalize()} • {duration}s"
            )
            hashtags_list = hashtags_list or ["#reel", "#shorts", "#video", "#ai", "#creative"]

        return {
            "ok": True,
            "video": final_video_b64,
            "filename": final_filename,
            "duration": duration,
            "style": style,
            "format": "mp4",
            "resolution": computed_resolution or "1080x1920",
            "fps": computed_fps or 24,
            "caption": caption_text,
            "hashtags": hashtags_list
        }
        
    except ValueError as e:
        # Missing API key or configuration error
        raise HTTPException(status_code=500, detail=str(e))
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        error_message = str(e)
        
        # Handle specific error cases
        if "Rate limit" in error_message or "429" in error_message:
            raise HTTPException(
                status_code=429,
                detail="Rate limit exceeded. Please try again in a few minutes."
            )
        elif "Model is loading" in error_message or "503" in error_message:
            raise HTTPException(
                status_code=503,
                detail="Video generation model is loading. Please try again in 20-30 seconds."
            )
        elif "timeout" in error_message.lower():
            raise HTTPException(
                status_code=504,
                detail="Video generation timed out. Try using a shorter duration or try again."
            )
        elif "Invalid" in error_message and "API key" in error_message:
            raise HTTPException(
                status_code=500,
                detail="API configuration error. Please contact support."
            )
        else:
            raise HTTPException(
                status_code=500,
                detail=f"Video generation error: {error_message}"
            )
