import replicate

client = replicate.Client(api_token="r8_your_token_here")

print("🎬 Testing Zeroscope public model...")
out = client.run(
    "tstramer/zeroscope-v2-xl:c4d7c0a914fdaec79bb56b7b5c72cb18dcfb2a2bba7d9f7881a0d064f8e1e6f3",
    input={
        "prompt": "a cinematic short video of a mountain landscape with smooth camera movement",
        "fps": 24,
        "num_frames": 24,
    },
)
print("✅ Output:", out)
