import os
import base64
import requests
from dotenv import load_dotenv
from typing import Optional
import time

# Load the same .env used by FastAPI app (backend/.env)
_BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_ENV_PATH = os.path.join(_BASE_DIR, ".env")
load_dotenv(_ENV_PATH)

# Get Hugging Face API key from environment (support multiple common names)
HUGGINGFACE_API_KEY = (
    os.getenv("HUGGINGFACE_API_KEY")
    or os.getenv("HUGGING_FACE_KEY")
    or os.getenv("HUGGINGFACE_KEY")
    or os.getenv("HUGGINGFACE_API_TOKEN")
    or os.getenv("HUGGINGFACEHUB_API_TOKEN")
)

# Hugging Face Inference API endpoint for Stable Diffusion (router)
MODEL_NAME = "stabilityai/stable-diffusion-xl-base-1.0"
API_URL = f"https://router.huggingface.co/hf-inference/models/{MODEL_NAME}"

headers = {
    "Authorization": f"Bearer {HUGGINGFACE_API_KEY}" if HUGGINGFACE_API_KEY else "",
    "Accept": "*/*",
}


def generate_image_with_huggingface(prompt: str, style: str = "modern") -> Optional[dict]:
    """
    Generate an image using Hugging Face's Stable Diffusion API.
    
    Args:
        prompt: The main idea/description for the image
        style: Visual style preference (realistic, cartoon, minimalist, modern)
    
    Returns:
        dict with 'image' (base64 string) or None if error
    """
    if not HUGGINGFACE_API_KEY:
        raise ValueError("Missing Hugging Face API key: set one of HUGGINGFACE_API_KEY, HUGGING_FACE_KEY, HUGGINGFACE_KEY, HUGGINGFACE_API_TOKEN, or HUGGINGFACEHUB_API_TOKEN in backend/.env")
    
    # Style-specific prompt enhancements
    style_prefixes = {
        "realistic": "photorealistic, high-quality, detailed, professional photography",
        "cartoon": "cartoon style, colorful, playful, animated, digital art",
        "minimalist": "minimalist, clean, simple, modern design, flat design",
        "modern": "modern, sleek, contemporary, professional, high-resolution"
    }
    
    style_description = style_prefixes.get(style, style_prefixes["modern"])
    
    # Construct the full prompt
    full_prompt = f"Generate a thumbnail for this idea: {prompt}. Style: {style_description}, bright, minimal, modern, high-resolution."
    
    try:
        # Up to 2 retries if model is loading
        attempts = 0
        last_err = None
        while attempts < 3:
            attempts += 1
            response = requests.post(
                API_URL,
                headers=headers,
                json={"inputs": full_prompt},
                timeout=90
            )

            # Model loading / retryable
            if response.status_code == 503:
                last_err = "Model is loading on Hugging Face. Retrying shortly..."
                time.sleep(3 if attempts < 3 else 0)
                continue

            # Unauthorized / rate limit
            if response.status_code == 401:
                raise Exception("Invalid Hugging Face API key")
            if response.status_code == 429:
                raise Exception("Rate limit exceeded. Please try again later")

            # Successful response can be image bytes or JSON
            if response.status_code == 200:
                content_type = response.headers.get("Content-Type", "")
                if "image" in content_type:
                    image_data = response.content
                    base64_image = base64.b64encode(image_data).decode('utf-8')
                    fmt = "png" if "png" in content_type.lower() else ("jpeg" if "jpeg" in content_type.lower() or "jpg" in content_type.lower() else "png")
                    return {"image": base64_image, "format": fmt}
                else:
                    # JSON body with potential error details
                    try:
                        err_json = response.json()
                        err_msg = err_json.get("error") or err_json
                    except Exception:
                        err_msg = response.text
                    raise Exception(f"Unexpected response from model (content-type: {content_type}): {err_msg}")

            # Other HTTP errors
            try:
                error_data = response.json()
                error_message = error_data.get("error", f"HTTP {response.status_code}")
            except Exception:
                error_message = f"HTTP {response.status_code}: {response.text}"
            raise Exception(f"Hugging Face API error: {error_message}")

        # If we exhausted retries
        raise Exception(last_err or "Model unavailable. Please try again later.")

    except requests.exceptions.Timeout:
        raise Exception("Request timed out. The image generation took too long.")
    except requests.exceptions.ConnectionError:
        raise Exception("Connection error. Please check your internet connection.")
    except Exception as e:
        raise Exception(f"Failed to generate image: {str(e)}")


def test_huggingface_connection():
    """Test the Hugging Face API connection"""
    if not HUGGINGFACE_API_KEY:
        print("❌ HUGGING_FACE_KEY not set in environment")
        return False
    
    try:
        # Simple test call
        response = requests.post(
            API_URL,
            headers=headers,
            json={"inputs": "test image, simple geometric shapes"},
            timeout=10
        )
        
        if response.status_code == 200:
            print("✅ Hugging Face API connection successful")
            return True
        else:
            print(f"❌ Hugging Face API returned status {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Hugging Face connection test failed: {e}")
        return False


