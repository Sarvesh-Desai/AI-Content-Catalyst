# Example Gemini helper (stubbed)
# Replace stub with real Gemini API calls when you have credentials.
import os, json

def call_gemini_stub(prompt: str):
    # Week 1: return a predictable JSON-shaped response so frontend can parse it.
    return {
        'title': 'Funny Coffee Reel — Quick Morning Routine',
        'hook_suggestion': 'Close-up on the coffee pouring with a surprising text overlay: "This one trick saved my mornings"',
        'raw_prompt_used': prompt
    }

# If you later integrate a real Gemini API call, use environment variable GEMINI_API_KEY
# and follow Google's official SDK or REST usage guidelines.
