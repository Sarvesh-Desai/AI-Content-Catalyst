# Video Reel Generation API

## Overview

The `/api/generate-reel` endpoint converts static images into short vertical video reels (6-12 seconds) using the Hugging Face **Stable Video Diffusion img2vid** model. This is perfect for creating engaging social media content from storyboard images or thumbnails.

## Endpoint Details

### POST `/api/generate-reel`

Generates a vertical MP4 video (1080x1920, 24fps) from an uploaded or base64-encoded image.

### Request Format

**Content-Type:** `multipart/form-data`

### Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `image` | File | Optional* | - | Uploaded image file (PNG, JPG, JPEG) |
| `image_base64` | string | Optional* | - | Base64 encoded image string |
| `idea` | string | Optional | - | Content idea description for context |
| `duration` | integer | Optional | 8 | Video duration in seconds (6-12) |
| `style` | string | Optional | "cinematic" | Video style: "cinematic", "dynamic", "smooth" |
| `hook_text` | string | Optional | - | Hook text overlay description |

**\*Note:** At least one of `image` or `image_base64` must be provided.

### Response Format

```json
{
  "ok": true,
  "video": "<base64_encoded_mp4>",
  "filename": "reel_8s.mp4",
  "duration": 8,
  "style": "cinematic",
  "format": "mp4",
  "resolution": "1080x1920",
  "fps": 24
}
```

### Error Responses

| Status Code | Description |
|-------------|-------------|
| 400 | Bad Request - Missing image or invalid parameters |
| 429 | Rate Limit Exceeded - Too many requests |
| 503 | Service Unavailable - Model is loading |
| 504 | Gateway Timeout - Video generation took too long |
| 500 | Internal Server Error - Other errors |

## Usage Examples

### Example 1: File Upload (cURL)

```bash
curl -X POST http://localhost:8000/api/generate-reel \
  -F "image=@/path/to/image.png" \
  -F "duration=8" \
  -F "style=cinematic" \
  -F "hook_text=Amazing content!" \
  -F "idea=Sunset over mountains"
```

### Example 2: Base64 Image (Python)

```python
import requests
import base64

# Read and encode image
with open("image.png", "rb") as f:
    image_data = base64.b64encode(f.read()).decode('utf-8')

# Make request
response = requests.post(
    "http://localhost:8000/api/generate-reel",
    data={
        "image_base64": image_data,
        "duration": 10,
        "style": "dynamic",
        "hook_text": "Watch this!"
    },
    timeout=120  # Video generation takes time
)

# Save result
if response.status_code == 200:
    result = response.json()
    video_bytes = base64.b64decode(result["video"])
    with open("output_reel.mp4", "wb") as f:
        f.write(video_bytes)
    print(f"✅ Video saved: {result['filename']}")
```

### Example 3: JavaScript/Fetch API

```javascript
const formData = new FormData();
const fileInput = document.getElementById('imageInput');
formData.append('image', fileInput.files[0]);
formData.append('duration', '8');
formData.append('style', 'cinematic');
formData.append('hook_text', 'Amazing!');

fetch('http://localhost:8000/api/generate-reel', {
  method: 'POST',
  body: formData
})
.then(response => response.json())
.then(data => {
  // Convert base64 to blob and create download link
  const videoBlob = base64ToBlob(data.video, 'video/mp4');
  const videoUrl = URL.createObjectURL(videoBlob);
  
  // Display or download
  const videoElement = document.createElement('video');
  videoElement.src = videoUrl;
  videoElement.controls = true;
  document.body.appendChild(videoElement);
})
.catch(error => console.error('Error:', error));

function base64ToBlob(base64, mimeType) {
  const byteCharacters = atob(base64);
  const byteArrays = [];
  
  for (let i = 0; i < byteCharacters.length; i += 512) {
    const slice = byteCharacters.slice(i, i + 512);
    const byteNumbers = new Array(slice.length);
    for (let j = 0; j < slice.length; j++) {
      byteNumbers[j] = slice.charCodeAt(j);
    }
    byteArrays.push(new Uint8Array(byteNumbers));
  }
  
  return new Blob(byteArrays, { type: mimeType });
}
```

### Example 4: Using test_video_generation.py

```bash
cd backend
python test_video_generation.py
```

This will:
1. Check backend health
2. Run validation tests
3. Optionally generate test videos with both file upload and base64 methods

## Technical Details

### Image Processing

- **Input:** Any image format supported by PIL (PNG, JPG, JPEG, etc.)
- **Max Size:** 10MB
- **Processing:** 
  - Automatically converted to RGB
  - Resized to 1080x1920 (vertical format)
  - Maintains aspect ratio with letterboxing
  - Centers image on black background if needed

### Video Generation

- **Model:** `stabilityai/stable-video-diffusion-img2vid`
- **Output Format:** MP4
- **Resolution:** 1080x1920 (vertical/portrait)
- **Frame Rate:** 24 fps
- **Duration:** 6-12 seconds (user-configurable)
- **Motion:** Controlled by `motion_bucket_id` parameter (1-255)

### Performance

- **Generation Time:** 60-120 seconds per video
- **First Request:** Model may take 20-30 seconds to warm up
- **Rate Limits:** Subject to Hugging Face API rate limits
- **Timeout:** 120 seconds

### Prompt Construction

The internal prompt is built as:

```
Turn this image into a {duration}-second vertical reel with smooth zoom & pan;
1080x1920, 24fps; {style} style; overlay hook text '{hook_text}'.
Cinematic motion, professional quality, engaging movement.
```

## Configuration

### Environment Variables

Add to your `.env` file:

```env
HUGGING_FACE_KEY=your_hugging_face_api_key_here
```

### Getting a Hugging Face API Key

1. Sign up at [huggingface.co](https://huggingface.co/join)
2. Go to Settings → Access Tokens
3. Create a new token with "Read" permissions
4. Copy the token to your `.env` file

## Error Handling

### Common Errors and Solutions

#### 1. "HUGGING_FACE_KEY environment variable is not set"
- **Solution:** Add your API key to `.env` file

#### 2. "Model is loading. Please try again in 20-30 seconds"
- **Solution:** Wait and retry. First request warms up the model

#### 3. "Rate limit exceeded"
- **Solution:** Wait a few minutes before retrying. Consider upgrading your HF account

#### 4. "Request timed out"
- **Solution:** 
  - Try a shorter duration (6-7 seconds)
  - Check your internet connection
  - Retry the request

#### 5. "Image file too large"
- **Solution:** Compress or resize image to under 10MB

## Integration Examples

### React Component

```jsx
import React, { useState } from 'react';

function VideoReelGenerator() {
  const [videoUrl, setVideoUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerate = async (imageFile, duration = 8) => {
    setLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('duration', duration);
    formData.append('style', 'cinematic');
    
    try {
      const response = await fetch('http://localhost:8000/api/generate-reel', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Generation failed');
      }
      
      const data = await response.json();
      
      // Convert base64 to blob URL
      const videoBlob = base64ToBlob(data.video, 'video/mp4');
      const url = URL.createObjectURL(videoBlob);
      setVideoUrl(url);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <input 
        type="file" 
        accept="image/*"
        onChange={(e) => handleGenerate(e.target.files[0])}
        disabled={loading}
      />
      
      {loading && <p>Generating video... (1-2 minutes)</p>}
      {error && <p style={{color: 'red'}}>{error}</p>}
      
      {videoUrl && (
        <video src={videoUrl} controls style={{width: '100%', maxWidth: '400px'}} />
      )}
    </div>
  );
}

export default VideoReelGenerator;
```

## Best Practices

1. **Input Images:**
   - Use high-quality images (1080px width minimum)
   - Vertical/portrait orientation works best
   - Clear, well-lit subjects
   - Avoid overly busy or complex images

2. **Duration:**
   - 6-8 seconds for quick social media clips
   - 10-12 seconds for more detailed content
   - Shorter durations generate faster

3. **Style Options:**
   - `"cinematic"` - Smooth, professional camera movements
   - `"dynamic"` - More energetic, faster motion
   - `"smooth"` - Subtle, gentle animations

4. **Error Handling:**
   - Always implement timeout handling (120s minimum)
   - Show loading indicators (generation takes time)
   - Provide retry options for 503 errors
   - Display helpful error messages to users

5. **User Experience:**
   - Show progress/loading states
   - Warn users about generation time
   - Allow cancellation if possible
   - Cache successful generations

## Testing

### Manual Testing with cURL

```bash
# Create a test image
convert -size 1080x1920 gradient:blue-purple test_gradient.png

# Generate video
curl -X POST http://localhost:8000/api/generate-reel \
  -F "image=@test_gradient.png" \
  -F "duration=8" \
  -F "style=cinematic" \
  --output response.json

# Extract and save video
python -c "import json, base64; data = json.load(open('response.json')); open('output.mp4', 'wb').write(base64.b64decode(data['video']))"
```

### Automated Testing

Run the provided test suite:

```bash
cd backend
python test_video_generation.py
```

## Limitations

1. **Generation Time:** 60-120 seconds per video
2. **Duration:** Limited to 6-12 seconds
3. **Rate Limits:** Subject to Hugging Face API quotas
4. **Model Availability:** May need to warm up on first use
5. **File Size:** Input images limited to 10MB
6. **Quality:** Dependent on input image quality

## Future Enhancements

Potential improvements:
- [ ] Custom motion paths
- [ ] Text overlay rendering
- [ ] Audio track integration
- [ ] Batch processing
- [ ] Progress tracking via websockets
- [ ] Multiple style presets
- [ ] Thumbnail preview generation
- [ ] Video quality options

## Support

For issues or questions:
1. Check the error message and refer to the "Common Errors" section
2. Verify your Hugging Face API key is valid
3. Test with the provided test script
4. Check Hugging Face status: https://status.huggingface.co/

## References

- [Stable Video Diffusion Documentation](https://huggingface.co/stabilityai/stable-video-diffusion-img2vid)
- [Hugging Face Inference API](https://huggingface.co/docs/api-inference/index)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
