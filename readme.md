# Deepfake Detection Backend

This is the FastAPI backend for the Deepfake Detection system.

## Requirements
- **Python Version:** 3.12.1
- Dependencies are listed in `requirements.txt`.

## Getting Started

### 1. Set up a virtual environment (recommended)
```bash
py -3.12 -m venv venv
venv\Scripts\activate
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
```

### 3. Run the API
```bash
uvicorn api:app --host 0.0.0.0 --port 8000 --reload
```

The API will be available at `http://localhost:8000`.