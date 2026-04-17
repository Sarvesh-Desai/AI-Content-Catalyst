import base64

# Read the base64 video data from the text file
with open("video_base64.txt", "r") as f:
    base64_video = f.read().strip()

# Decode the base64 string into bytes
video_bytes = base64.b64decode(base64_video)

# Save the decoded bytes as an MP4 file
output_path = "reel_output.mp4"
with open(output_path, "wb") as f:
    f.write(video_bytes)

print(f"✅ Video saved successfully! Open '{output_path}' to watch it.")
