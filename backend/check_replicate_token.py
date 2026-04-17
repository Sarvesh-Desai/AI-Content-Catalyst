import os
import replicate
from dotenv import load_dotenv

# Load .env from your backend directory
load_dotenv()

token = os.getenv("REPLICATE_API_TOKEN")

if not token:
    print("❌ No REPLICATE_API_TOKEN found in .env file.")
    exit()

print(f"🔑 Using token starting with: {token[:10]}...")

try:
    # Try a lightweight endpoint call
    client = replicate.Client(api_token=token)
    models = client.models.list()  # just tests authentication
    print("✅ Replicate token is valid and authentication succeeded!")
except Exception as e:
    print("❌ Invalid or unauthorized token!")
    print("Error details:", e)
