# API Quick Reference - Video Reel Generation

## Quick Start

```bash
# 1. Install dependencies
cd backend
pip install -r requirements.txt

# 2. Set up environment variables
# Add to .env file:
HUGGING_FACE_KEY=your_api_key_here

# 3. Start the server
uvicorn app.main:app --reload

# 4. Test the endpoint
python test_video_generation.py
```

## Endpoint

**POST** `/api/generate-reel`

## cURL Examples

### Basic Upload
```bash
curl -X POST http://localhost:8000/api/generate-reel \
  -F "image=@image.png" \
  -F "duration=8"
```

### Full Options
```bash
curl -X POST http://localhost:8000/api/generate-reel \
  -F "image=@image.png" \
  -F "duration=10" \
  -F "style=cinematic" \
  -F "hook_text=Watch this amazing transformation!" \
  -F "idea=Sunset over mountains" \
  -o response.json
```

### Using Base64
```bash
# Encode image
BASE64_IMAGE=$(base64 -w 0 image.png)

# Send request
curl -X POST http://localhost:8000/api/generate-reel \
  -F "image_base64=$BASE64_IMAGE" \
  -F "duration=8"
```

## Python Examples

### Basic Usage
```python
import requests

files = {'image': open('image.png', 'rb')}
data = {'duration': 8, 'style': 'cinematic'}

response = requests.post(
    'http://localhost:8000/api/generate-reel',
    files=files,
    data=data,
    timeout=120
)

result = response.json()
print(f"Video: {result['filename']}")
```

### Save Video
```python
import base64

video_data = base64.b64decode(result['video'])
with open('output.mp4', 'wb') as f:
    f.write(video_data)
```

### With Error Handling
```python
try:
    response = requests.post(url, files=files, data=data, timeout=120)
    response.raise_for_status()
    
    result = response.json()
    print(f"✅ Success: {result['filename']}")
    
except requests.exceptions.Timeout:
    print("⏱️ Timeout - generation takes 1-2 minutes")
except requests.exceptions.HTTPError as e:
    if e.response.status_code == 429:
        print("🚫 Rate limit exceeded")
    elif e.response.status_code == 503:
        print("⏳ Model loading - retry in 30 seconds")
    else:
        print(f"❌ Error: {e.response.json()}")
```

## JavaScript/Fetch

### Basic Upload
```javascript
const formData = new FormData();
formData.append('image', imageFile);
formData.append('duration', '8');
formData.append('style', 'cinematic');

const response = await fetch('http://localhost:8000/api/generate-reel', {
  method: 'POST',
  body: formData
});

const data = await response.json();
```

### Download Video
```javascript
// Convert base64 to blob
const videoBlob = base64ToBlob(data.video, 'video/mp4');
const url = URL.createObjectURL(videoBlob);

// Download
const a = document.createElement('a');
a.href = url;
a.download = data.filename;
a.click();

// Helper function
function base64ToBlob(base64, mimeType) {
  const byteCharacters = atob(base64);
  const byteArrays = [];
  
  for (let i = 0; i < byteCharacters.length; i += 512) {
    const slice = byteCharacters.slice(i, i + 512);
    const byteNumbers = Array.from(slice, c => c.charCodeAt(0));
    byteArrays.push(new Uint8Array(byteNumbers));
  }
  
  return new Blob(byteArrays, { type: mimeType });
}
```

## Request Parameters

| Field | Type | Required | Default | Range/Options |
|-------|------|----------|---------|---------------|
| `image` | File | * | - | PNG, JPG, JPEG (max 10MB) |
| `image_base64` | String | * | - | Base64 encoded image |
| `duration` | Integer | No | 8 | 6-12 seconds |
| `style` | String | No | "cinematic" | "cinematic", "dynamic", "smooth" |
| `hook_text` | String | No | - | Any text description |
| `idea` | String | No | - | Content description |

\* Either `image` or `image_base64` required

## Response Format

### Success (200)
```json
{
  "ok": true,
  "video": "<base64_mp4_data>",
  "filename": "reel_8s.mp4",
  "duration": 8,
  "style": "cinematic",
  "format": "mp4",
  "resolution": "1080x1920",
  "fps": 24
}
```

### Error (4xx, 5xx)
```json
{
  "detail": "Error message here"
}
```

## Status Codes

| Code | Meaning | Action |
|------|---------|--------|
| 200 | Success | Process the video |
| 400 | Bad Request | Check parameters |
| 429 | Rate Limited | Wait and retry |
| 503 | Model Loading | Wait 30s and retry |
| 504 | Timeout | Use shorter duration |
| 500 | Server Error | Check logs |

## Common Issues

### 1. Timeout
**Problem:** Request takes too long  
**Solution:** 
- Increase timeout to 120+ seconds
- Use shorter duration (6-7s)
- Retry the request

### 2. Rate Limit
**Problem:** Too many requests  
**Solution:**
- Wait 2-5 minutes
- Implement retry logic with exponential backoff

### 3. Model Loading
**Problem:** First request fails with 503  
**Solution:**
- Wait 20-30 seconds
- Retry automatically
- This only happens on first use

### 4. Large Files
**Problem:** "File too large" error  
**Solution:**
- Compress image before upload
- Use image under 10MB
- Consider resizing to 1080px width

## Performance Tips

1. **Image Size:** Use 1080px width for best results
2. **Duration:** 6-8s generates faster than 10-12s
3. **Caching:** Cache generated videos to avoid regeneration
4. **Retry Logic:** Implement automatic retry for 503 errors
5. **Timeout:** Set minimum 120s timeout

## Testing

### Health Check
```bash
curl http://localhost:8000/api/health
```

### Run Test Suite
```bash
cd backend
python test_video_generation.py
```

### Manual Test with Sample Image
```bash
# Create test image
convert -size 1080x1920 gradient:blue-purple test.png

# Generate video
curl -X POST http://localhost:8000/api/generate-reel \
  -F "image=@test.png" \
  -F "duration=8" \
  --output response.json

# Extract video
python3 -c "
import json, base64
with open('response.json') as f:
    data = json.load(f)
with open('output.mp4', 'wb') as f:
    f.write(base64.b64decode(data['video']))
print('Video saved to output.mp4')
"
```

## Postman Collection

### Request Setup
1. Method: **POST**
2. URL: `http://localhost:8000/api/generate-reel`
3. Body: **form-data**
4. Fields:
   - `image`: File
   - `duration`: 8
   - `style`: cinematic
   - `hook_text`: "Your text here"

### Environment Variables
```json
{
  "api_url": "http://localhost:8000",
  "timeout": 120000
}
```

## Integration Checklist

- [ ] Add Hugging Face API key to `.env`
- [ ] Install dependencies (`pip install -r requirements.txt`)
- [ ] Test health endpoint
- [ ] Run test suite
- [ ] Implement proper error handling
- [ ] Add loading states (1-2 min wait)
- [ ] Configure CORS if needed
- [ ] Set up proper timeouts (120s+)
- [ ] Add retry logic for 503 errors
- [ ] Implement progress indicators

## API Rate Limits

**Hugging Face Free Tier:**
- ~1000 requests per month
- Rate limit resets monthly
- Consider upgrade for production

**Best Practices:**
- Cache generated videos
- Implement request queuing
- Show rate limit warnings
- Consider video storage service

## Next Steps

1. **Frontend Integration:**
   - Use provided React component
   - Add to existing UI
   - Customize styling

2. **Backend Enhancements:**
   - Add video storage
   - Implement caching
   - Add job queue (Celery)
   - Set up monitoring

3. **Production:**
   - Use environment-specific config
   - Set up CDN for videos
   - Implement analytics
   - Add usage limits

## Support

**Documentation:**
- Full guide: `VIDEO_REEL_GENERATION.md`
- Hugging Face: https://huggingface.co/stabilityai/stable-video-diffusion-img2vid

**Troubleshooting:**
1. Check backend logs
2. Verify API key
3. Test with curl
4. Run test suite
5. Check HF status: https://status.huggingface.co/
