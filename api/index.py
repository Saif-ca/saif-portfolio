"""FastAPI entrypoint for the portfolio chatbot backend."""

from __future__ import annotations

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

try:
    from api.matcher import load_content, match_question
except ImportError:
    from matcher import load_content, match_question

MAX_MESSAGE_LENGTH = 200

app = FastAPI(title="Saif Portfolio Chatbot API")

# Load sanitized content once at module startup (no messages are ever stored or logged).
_CONTENT = load_content()


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    answer: str
    action: str | None = None
    suggestions: list[str]


@app.get("/api/health")
def health() -> dict[str, str]:
    """Lightweight health check endpoint."""
    return {"status": "ok"}


@app.post("/api/chat", response_model=ChatResponse)
def chat(payload: ChatRequest) -> ChatResponse:
    """Match a short user question against portfolio FAQ intents."""
    raw_message = payload.message

    if len(raw_message) > MAX_MESSAGE_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Message must be {MAX_MESSAGE_LENGTH} characters or fewer.",
        )

    cleaned = raw_message.strip()
    if not cleaned:
        raise HTTPException(
            status_code=400,
            detail="Message must not be empty.",
        )

    result = match_question(cleaned, content_data=_CONTENT)
    return ChatResponse(**result)
