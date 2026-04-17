import os
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=api_key)

MODEL_NAME = "models/gemini-2.5-flash"  # ✅ Use from your list_models.py output

def generate_content(prompt: str) -> str:
    try:
        model = genai.GenerativeModel(MODEL_NAME)
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"Gemini API error: {str(e)}")
        return f"Error: {str(e)}"


def generate_image_description(prompt: str) -> str:
    """
    Generate a detailed image description using Gemini.
    This can be used to create prompts for image generation services.
    """
    try:
        model = genai.GenerativeModel(MODEL_NAME)
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        return str(e)
