import os
import mimetypes
import requests
from dotenv import load_dotenv
load_dotenv(override=True)
PINATA_API_KEY = os.getenv("PINATA_API_KEY")
PINATA_API_SECRET = os.getenv("PINATA_API_SECRET")
PINATA_URL = "https://api.pinata.cloud/pinning/pinFileToIPFS"
def upload_to_ipfs(file_bytes: bytes, filename: str):
    if not PINATA_API_KEY or not PINATA_API_SECRET:
        raise RuntimeError("PINATA_API_KEY or PINATA_API_SECRET missing")

    mime_type, _ = mimetypes.guess_type(filename)
    mime_type = mime_type or "application/octet-stream"
    headers = {
        "pinata_api_key": PINATA_API_KEY,
        "pinata_secret_api_key": PINATA_API_SECRET,
    }
    files = {
        "file": (filename, file_bytes, mime_type)
    }
    session = requests.Session()
    session.trust_env = False 
    session.headers.update(headers)

    try:
        print(f"📤 Uploading to Pinata: {filename} ({len(file_bytes)/1024:.1f} KB)")
        response = session.post(
            PINATA_URL,
            files=files,
            timeout=(60, 300)  
        )
        if response.status_code != 200:
            raise RuntimeError(
                f"Pinata error {response.status_code}: {response.text}"
            )
        data = response.json()
        return {
            "cid": data["IpfsHash"],
            "url": f"https://gateway.pinata.cloud/ipfs/{data['IpfsHash']}"
        }
    except requests.exceptions.RequestException as e:
        raise RuntimeError(f"❌ Pinata request failed: {e}")
