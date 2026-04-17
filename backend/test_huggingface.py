"""
Test script for Hugging Face image generation integration.
Run this to verify your Hugging Face API setup is working correctly.
"""

import os
import sys
from dotenv import load_dotenv
from services.huggingface_service import test_huggingface_connection, generate_image_with_huggingface

# Load environment variables
load_dotenv()

def main():
    print("=" * 60)
    print("Hugging Face Integration Test")
    print("=" * 60)
    print()
    
    # Check if API key is set
    api_key = os.getenv("HUGGING_FACE_KEY")
    if not api_key:
        print("❌ ERROR: HUGGING_FACE_KEY not found in environment variables")
        print()
        print("To fix this:")
        print("1. Create a .env file in the backend/ directory")
        print("2. Add: HUGGING_FACE_KEY=hf_your_token_here")
        print("3. Get your token from: https://huggingface.co/settings/tokens")
        sys.exit(1)
    else:
        print(f"✅ Found HUGGING_FACE_KEY (length: {len(api_key)})")
        print()
    
    # Test connection
    print("Testing Hugging Face API connection...")
    print("-" * 60)
    if test_huggingface_connection():
        print()
        print("✅ Connection test passed!")
        print()
        
        # Try generating a test image
        print("Generating a test image...")
        print("-" * 60)
        try:
            result = generate_image_with_huggingface(
                "A modern laptop on a desk with coffee and plants, bright natural lighting",
                style="realistic"
            )
            
            if result and result.get("image"):
                print(f"✅ Image generated successfully!")
                print(f"   - Format: {result.get('format')}")
                print(f"   - Image size: {len(result['image'])} base64 characters")
                print()
                print("🎉 Hugging Face integration is working correctly!")
                print()
                print("You can now:")
                print("1. Start the backend: uvicorn app.main:app --reload")
                print("2. Start the frontend and try the 'Generate Visual' button")
            else:
                print("❌ Image generation returned empty result")
        except Exception as e:
            print(f"❌ Error generating test image: {e}")
            print()
            print("This might be due to:")
            print("- Rate limiting on Hugging Face")
            print("- Model is loading (wait a few seconds and try again)")
            print("- Network connectivity issues")
    else:
        print()
        print("❌ Connection test failed!")
        print()
        print("Please check:")
        print("1. Your HUGGING_FACE_KEY is correct")
        print("2. You have an active internet connection")
        print("3. Your Hugging Face account has API access enabled")

if __name__ == "__main__":
    main()


