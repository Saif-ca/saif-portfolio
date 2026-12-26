# Portfolio Chatbot API (Step 7)

Local keyword-matching FastAPI backend backed by `content/content.json`.
No external APIs or LLMs are called, and incoming messages are never stored or logged.

## Endpoints

- `GET /api/health` — returns `{"status": "ok"}`
- `POST /api/chat` — accepts `{"message": "<1..200 chars>"}` and returns:
  ```json
  { "answer": "...", "action": "... | null", "suggestions": ["..."] }
  ```

## Setup

Create a virtual environment (Python 3.12–3.14 recommended; matches Vercel's Python runtime) and install dependencies from the project root:

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
```

To run the API locally or execute the FastAPI endpoint tests, also install `uvicorn` and `httpx`:

```powershell
.\.venv\Scripts\pip install uvicorn httpx
```

## Run tests

```powershell
.\.venv\Scripts\python -m pytest api/tests/test_matcher.py -v
```

## Run locally with uvicorn

From the project root:

```powershell
.\.venv\Scripts\uvicorn api.index:app --reload --port 8000
```

Test it in another terminal:

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/health
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8000/api/chat `
  -ContentType "application/json" `
  -Body '{"message": "What is LUMOS?"}'
```

## Vercel bundling

`vercel.json` includes `content/content.json` with the `api/index.py` Python function and excludes `api/tests/**`.
