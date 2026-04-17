"""
Test script for video generation endpoint
"""
import requests
import base64
import os
from PIL import Image
import io

# Test configuration
BASE_URL = "http://localhost:8000"
ENDPOINT = f"{BASE_URL}/api/generate-reel"


def create_test_image():
    """Create a simple test image (vertical format)"""
    # Create a gradient image
    width, height = 1080, 1920
    img = Image.new('RGB', (width, height))
    pixels = img.load()
    
    for y in range(height):
        for x in range(width):
            # Create a blue to purple gradient
            r = int(100 + (y / height) * 155)
            g = int(50 + (y / height) * 100)
            b = 255
            pixels[x, y] = (r, g, b)
    
    # Save to bytes
    output = io.BytesIO()
    img.save(output, format='PNG')
    return output.getvalue()


def test_with_file_upload():
    """Test 1: Upload image file via multipart/form-data"""
    print("\n" + "="*60)
    print("TEST 1: File Upload")
    print("="*60)
    
    image_bytes = create_test_image()
    
    files = {
        'image': ('test_image.png', image_bytes, 'image/png')
    }
    
    data = {
        'duration': 8,
        'style': 'cinematic',
        'idea': 'Dynamic gradient animation',
        'hook_text': 'Amazing visual effects!'
    }
    
    try:
        print("Sending request...")
        response = requests.post(ENDPOINT, files=files, data=data, timeout=120)
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Success!")
            print(f"   Filename: {result.get('filename')}")
            print(f"   Duration: {result.get('duration')}s")
            print(f"   Resolution: {result.get('resolution')}")
            print(f"   FPS: {result.get('fps')}")
            print(f"   Video data length: {len(result.get('video', ''))[:100]}... (base64)")
            
            # Optionally save the video
            if 'video' in result:
                video_data = base64.b64decode(result['video'])
                output_path = 'test_output_reel.mp4'
                with open(output_path, 'wb') as f:
                    f.write(video_data)
                print(f"   Saved to: {output_path}")
        else:
            print(f"❌ Failed: {response.text}")
            
    except requests.exceptions.Timeout:
        print("❌ Request timed out (video generation can take 1-2 minutes)")
    except Exception as e:
        print(f"❌ Error: {e}")


def test_with_base64():
    """Test 2: Send base64 encoded image"""
    print("\n" + "="*60)
    print("TEST 2: Base64 Upload")
    print("="*60)
    
    image_bytes = create_test_image()
    image_base64 = base64.b64encode(image_bytes).decode('utf-8')
    
    data = {
        'image_base64': image_base64,
        'duration': 6,
        'style': 'dynamic',
        'hook_text': 'Quick animation'
    }
    
    try:
        print("Sending request...")
        response = requests.post(ENDPOINT, data=data, timeout=120)
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print("✅ Success!")
            print(f"   Filename: {result.get('filename')}")
            print(f"   Duration: {result.get('duration')}s")
        else:
            print(f"❌ Failed: {response.text}")
            
    except requests.exceptions.Timeout:
        print("❌ Request timed out")
    except Exception as e:
        print(f"❌ Error: {e}")


def test_validation():
    """Test 3: Validation errors"""
    print("\n" + "="*60)
    print("TEST 3: Validation Tests")
    print("="*60)
    
    # Test 3a: No image provided
    print("\n3a. Testing no image (should fail with 400)...")
    try:
        response = requests.post(ENDPOINT, data={'duration': 8})
        print(f"   Status Code: {response.status_code}")
        if response.status_code == 400:
            print(f"   ✅ Correctly rejected: {response.json().get('detail')}")
        else:
            print(f"   ❌ Unexpected response")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 3b: Invalid duration
    print("\n3b. Testing invalid duration (should fail with 400)...")
    try:
        image_bytes = create_test_image()
        files = {'image': ('test.png', image_bytes, 'image/png')}
        data = {'duration': 20}  # Too long
        
        response = requests.post(ENDPOINT, files=files, data=data)
        print(f"   Status Code: {response.status_code}")
        if response.status_code == 400:
            print(f"   ✅ Correctly rejected: {response.json().get('detail')}")
        else:
            print(f"   ❌ Unexpected response")
    except Exception as e:
        print(f"   ❌ Error: {e}")


def test_health():
    """Test health endpoint first"""
    print("\n" + "="*60)
    print("Checking Backend Health")
    print("="*60)
    
    try:
        response = requests.get(f"{BASE_URL}/api/health", timeout=5)
        if response.status_code == 200:
            print("✅ Backend is running")
            return True
        else:
            print(f"❌ Backend returned {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Cannot connect to backend: {e}")
        print(f"   Make sure the server is running at {BASE_URL}")
        return False


if __name__ == "__main__":
    print("\n" + "🎬 VIDEO REEL GENERATION TEST SUITE".center(60, "="))
    print("\nThis script tests the /api/generate-reel endpoint")
    print(f"Backend URL: {BASE_URL}")
    print("\n⚠️  Note: Video generation can take 1-2 minutes per request")
    print("   The Hugging Face model may need to warm up on first use")
    
    # Check backend health
    if not test_health():
        print("\n❌ Cannot proceed without backend connection")
        print("\nTo start the backend, run:")
        print("   cd backend")
        print("   uvicorn app.main:app --reload")
        exit(1)
    
    # Run tests
    print("\n" + "="*60)
    print("Starting Tests...")
    print("="*60)
    
    # Quick validation tests first
    test_validation()
    
    # Ask user before running longer tests
    print("\n" + "="*60)
    choice = input("\nRun full video generation tests? (takes 2-4 min) [y/N]: ")
    
    if choice.lower() == 'y':
        test_with_file_upload()
        test_with_base64()
    else:
        print("\nSkipping video generation tests.")
        print("To test manually:")
        print("1. Use Postman or curl to send a request")
        print("2. Or use the frontend UI once integrated")
    
    print("\n" + "="*60)
    print("Tests Complete!")
    print("="*60)
