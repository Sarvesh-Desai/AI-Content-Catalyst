#!/usr/bin/env python3
"""
Test script for the AI Image Generator feature
"""
import requests
import json

def test_image_generation():
    """Test the /api/generate-image endpoint"""
    url = "http://localhost:8000/api/generate-image"
    
    test_data = {
        "idea": "AI-powered social media content creation tool for creators",
        "style": "modern"
    }
    
    try:
        print("Testing AI Image Generation...")
        print(f"Request: {json.dumps(test_data, indent=2)}")
        
        response = requests.post(url, json=test_data)
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            data = response.json()
            if data.get("ok") and data.get("image"):
                print("✅ Image generation successful!")
                print(f"Generated image (base64 length): {len(data['image'])}")
                return True
            else:
                print("❌ Image generation failed - no image in response")
                return False
        else:
            print(f"❌ Request failed with status {response.status_code}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to backend. Make sure it's running on localhost:8000")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

if __name__ == "__main__":
    test_image_generation()

