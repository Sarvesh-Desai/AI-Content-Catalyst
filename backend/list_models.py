# list_models.py
import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
print("API Key loaded:", bool(api_key))

genai.configure(api_key=api_key)

print("\nAvailable Gemini models that support generateContent:\n")
for m in genai.list_models():
    if "generateContent" in m.supported_generation_methods:
        print("-", m.name)
