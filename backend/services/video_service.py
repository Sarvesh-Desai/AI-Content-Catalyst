import os
import io
import base64
import tempfile
import numpy as np
import time
from typing import Optional
from PIL import Image
from moviepy.editor import ImageClip


def process_image_input(image_file_bytes: Optional[bytes] = None, image_base64: Optional[str] = None):
    """Convert uploaded image (file or base64) into RGB format."""
    if image_file_bytes:
        image = Image.open(io.BytesIO(image_file_bytes))
    elif image_base64:
        if "," in image_base64:
            image_base64 = image_base64.split(",", 1)[1]
        image = Image.open(io.BytesIO(base64.b64decode(image_base64)))
    else:
        raise ValueError("No image provided")

    # Resize to portrait (1080x1920)
    image = image.convert("RGB").resize((1080, 1920))
    return image


def generate_video_reel(
    image_file_bytes: Optional[bytes] = None,
    image_base64: Optional[str] = None,
    idea: Optional[str] = None,
    duration: int = 8,
    style: str = "cinematic",
    hook_text: Optional[str] = None
):
    """
    🎬 Offline Local Image → Video Generator (Windows Safe, No ImageMagick)
    Creates a short zoom animation from an image using MoviePy.
    """

    print("🎥 Generating local reel video...")

    # Load image
    img = process_image_input(image_file_bytes, image_base64)
    frame = np.array(img)
    h, w, _ = frame.shape

    clip = ImageClip(frame).set_duration(duration).resize(height=1080)

    # Zoom-in effect
    def zoom_in_effect(get_frame, t):
        zoom_factor = 1 + 0.05 * (t / duration)
        frame = get_frame(t)
        new_h, new_w = int(h / zoom_factor), int(w / zoom_factor)
        top = (h - new_h) // 2
        left = (w - new_w) // 2
        cropped = frame[top:top + new_h, left:left + new_w]
        return np.array(Image.fromarray(cropped).resize((w, h)))

    animated_clip = clip.fl(zoom_in_effect)

    # Export video to temp file
    temp_output = tempfile.NamedTemporaryFile(delete=False, suffix=".mp4")
    temp_output.close()  # 🧠 Close handle immediately (important on Windows)

    try:
        animated_clip.write_videofile(
            temp_output.name,
            fps=24,
            codec="libx264",
            audio=False,
            verbose=False,
            logger=None
        )

        # Give FFmpeg time to fully release file lock
        time.sleep(1)

        # Read video as base64
        with open(temp_output.name, "rb") as f:
            video_b64 = base64.b64encode(f.read()).decode("utf-8")

    finally:
        animated_clip.close()
        try:
            os.remove(temp_output.name)  # 🧹 Delete only after closing
        except PermissionError:
            print("⚠️ Warning: Could not delete temp file immediately (Windows file lock). Will skip cleanup.")

    print("✅ Video generation complete!")

    return {
        "video": video_b64,
        "filename": "reel.mp4",
        "duration": duration,
        "style": style,
        "format": "mp4",
        "resolution": "1080x1920",
        "fps": 24,
        "source": "local-offline",
    }
