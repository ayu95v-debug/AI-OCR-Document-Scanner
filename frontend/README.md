# AI OCR Document Scanner

## Run locally

1. In a terminal, start the FastAPI backend:

   ```powershell
   cd backend
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   python -m pip install -r requirements.txt
   python -m uvicorn main:app --reload
   ```

   EasyOCR downloads its language model on first startup, so the first run
   needs an internet connection and can take longer than subsequent runs.

2. In another terminal, start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

   Vite proxies `/api` requests to `http://127.0.0.1:8000`. To use another
   backend URL, set `VITE_API_BASE_URL` before starting/building the frontend.
   When the frontend and backend use different origins, set `CORS_ORIGINS` on
   the backend to a comma-separated list of allowed frontend origins.
