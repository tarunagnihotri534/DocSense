# DocSense — Hugging Face Donut Receipt Inference Backend

FastAPI Python backend service for offline / local GPU inference using your trained Donut receipt model: [`xSjx/donut-receipts-final`](https://huggingface.co/xSjx/donut-receipts-final).

---

## 1. Setup & Installation

1. Create a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On Linux/macOS:
   source venv/bin/activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

---

## 2. Launching the Backend Server

Run the server with Uvicorn:
```bash
python main.py
```
Or directly using Uvicorn CLI:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

The API will run on `http://localhost:8000`. You can test endpoints via the interactive Swagger UI at `http://localhost:8000/docs`.

---

## 3. Connect DocSense Next.js Frontend

Open [.env.local](file:///c:/Projects/DocSense/.env.local) in the DocSense root directory and configure:

```env
BACKEND_URL=http://localhost:8000
```

When `BACKEND_URL` is set, DocSense automatically proxies document extractions directly to your local Python Donut model server!
