#!/bin/bash

# Quick test script for the video reel generation endpoint
# Usage: ./test_endpoint.sh

echo "=========================================="
echo "Video Reel Generation API Test"
echo "=========================================="
echo ""

# Configuration
API_URL="http://localhost:8000"
ENDPOINT="$API_URL/api/generate-reel"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Check if backend is running
echo -e "${YELLOW}[1/4] Checking backend health...${NC}"
HEALTH_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL/api/health")

if [ "$HEALTH_RESPONSE" -eq 200 ]; then
    echo -e "${GREEN}✅ Backend is running${NC}"
else
    echo -e "${RED}❌ Backend is not responding (HTTP $HEALTH_RESPONSE)${NC}"
    echo "Please start the backend with: uvicorn app.main:app --reload"
    exit 1
fi
echo ""

# Step 2: Create a test image
echo -e "${YELLOW}[2/4] Creating test image...${NC}"

# Check if ImageMagick is available
if command -v convert &> /dev/null; then
    convert -size 1080x1920 gradient:blue-purple test_image.png
    echo -e "${GREEN}✅ Test image created (test_image.png)${NC}"
else
    echo -e "${YELLOW}⚠️  ImageMagick not found, checking for existing test image...${NC}"
    if [ ! -f "test_image.png" ]; then
        echo -e "${RED}❌ No test image found${NC}"
        echo "Please provide a test_image.png file in the current directory"
        echo "Or install ImageMagick: apt-get install imagemagick"
        exit 1
    else
        echo -e "${GREEN}✅ Using existing test_image.png${NC}"
    fi
fi
echo ""

# Step 3: Test validation (should fail)
echo -e "${YELLOW}[3/4] Testing validation (no image - should fail)...${NC}"
VALIDATION_RESPONSE=$(curl -s -X POST "$ENDPOINT" \
  -F "duration=8" \
  -w "\nHTTP_CODE:%{http_code}")

HTTP_CODE=$(echo "$VALIDATION_RESPONSE" | grep "HTTP_CODE" | cut -d':' -f2)

if [ "$HTTP_CODE" -eq 400 ]; then
    echo -e "${GREEN}✅ Validation working correctly (returned 400)${NC}"
else
    echo -e "${RED}❌ Unexpected response: $HTTP_CODE${NC}"
fi
echo ""

# Step 4: Generate video (this is optional and takes time)
echo -e "${YELLOW}[4/4] Testing video generation...${NC}"
echo -e "${YELLOW}⚠️  Note: This will take 1-2 minutes!${NC}"
echo ""
read -p "Do you want to proceed with video generation? (y/N): " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Sending request to generate video...${NC}"
    echo "Parameters:"
    echo "  - Image: test_image.png"
    echo "  - Duration: 8 seconds"
    echo "  - Style: cinematic"
    echo ""
    
    # Make the request and save response
    curl -X POST "$ENDPOINT" \
      -F "image=@test_image.png" \
      -F "duration=8" \
      -F "style=cinematic" \
      -F "hook_text=Test video generation" \
      -F "idea=Gradient animation test" \
      -o response.json \
      -w "\nHTTP Status: %{http_code}\nTime: %{time_total}s\n"
    
    HTTP_CODE=$?
    
    if [ $HTTP_CODE -eq 0 ] && [ -f response.json ]; then
        # Check if response contains video data
        if grep -q '"video"' response.json; then
            echo -e "${GREEN}✅ Video generated successfully!${NC}"
            
            # Extract video and save to file
            python3 << EOF
import json
import base64

try:
    with open('response.json', 'r') as f:
        data = json.load(f)
    
    if 'video' in data:
        video_bytes = base64.b64decode(data['video'])
        with open('test_output.mp4', 'wb') as f:
            f.write(video_bytes)
        
        print("✅ Video saved to: test_output.mp4")
        print(f"   Filename: {data.get('filename', 'N/A')}")
        print(f"   Duration: {data.get('duration', 'N/A')}s")
        print(f"   Resolution: {data.get('resolution', 'N/A')}")
        print(f"   FPS: {data.get('fps', 'N/A')}")
    else:
        print("❌ No video data in response")
except Exception as e:
    print(f"❌ Error processing response: {e}")
EOF
        else
            echo -e "${RED}❌ Generation failed${NC}"
            echo "Response:"
            cat response.json | python3 -m json.tool
        fi
    else
        echo -e "${RED}❌ Request failed${NC}"
    fi
else
    echo -e "${YELLOW}Skipped video generation test${NC}"
fi

echo ""
echo "=========================================="
echo "Test Complete!"
echo "=========================================="
echo ""
echo "Files created:"
echo "  - test_image.png (test input)"
if [ -f "response.json" ]; then
    echo "  - response.json (API response)"
fi
if [ -f "test_output.mp4" ]; then
    echo "  - test_output.mp4 (generated video)"
fi
echo ""
echo "To test manually with curl:"
echo "  curl -X POST $ENDPOINT \\"
echo "    -F \"image=@your_image.png\" \\"
echo "    -F \"duration=8\" \\"
echo "    -F \"style=cinematic\""
echo ""
