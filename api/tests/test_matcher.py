"""Tests for the portfolio chatbot matcher and FastAPI endpoints."""

from __future__ import annotations

import pytest

from api.matcher import IGNORED_KEYS, load_content, match_question

CONTENT = load_content()
FALLBACK_TEXT = CONTENT["fallback"]

FAQ_ANSWERS = {item["intent"]: item["answer"] for item in CONTENT["faq"]}
FAQ_ACTIONS = {item["intent"]: item.get("action") for item in CONTENT["faq"]}


def _contains_ignored_keys(value: object) -> bool:
    if isinstance(value, dict):
        if any(key in IGNORED_KEYS for key in value):
            return True
        return any(_contains_ignored_keys(entry) for entry in value.values())
    if isinstance(value, list):
        return any(_contains_ignored_keys(item) for item in value)
    return False


# ---------------------------------------------------------------------------
# Matching tests (35 sample questions across all intents + fallback)
# ---------------------------------------------------------------------------

EXPECTED_INTENT_CASES = [
    # where_study
    ("Where did you study?", "where_study"),
    ("What college did you graduate from?", "where_study"),
    ("Tell me about your BTech degree", "where_study"),
    ("What are your educational qualifications?", "where_study"),
    # resume
    ("Give me your resume", "resume"),
    ("Can I download your CV?", "resume"),
    ("curriculum vitae please", "resume"),
    # lumos
    ("What is LUMOS?", "lumos"),
    ("Tell me about the smart classroom automation system", "lumos"),
    ("What was your final year project?", "lumos"),
    ("lumos", "lumos"),
    # skills
    ("What are your skills?", "skills"),
    ("What tech stack do you use?", "skills"),
    ("Which technologies and tools do you work with?", "skills"),
    ("What programming languages do you know?", "skills"),
    # contact
    ("How can I contact you?", "contact"),
    ("What is your email address?", "contact"),
    ("Can I hire you or connect on LinkedIn?", "contact"),
    ("Share your GitHub link", "contact"),
    # availability / relocation
    ("Are you open to relocation?", "availability"),
    ("Will you relocate for a role?", "availability"),
    ("Are you available for new opportunities?", "availability"),
    # python
    ("Do you know Python?", "python"),
    ("Tell me about your backend API work with Python", "python"),
    ("python", "python"),
    # face recognition
    ("Tell me about face recognition", "face_recognition"),
    ("How does facial recognition attendance work?", "face_recognition"),
    ("Do you use OpenCV for machine learning?", "face_recognition"),
    # additional intents
    ("What is your current role?", "current_role"),
    ("Tell me about your IoT and embedded hardware work", "iot_embedded"),
    ("What internships have you done?", "experience"),
    ("Tell me about your NSS leadership", "leadership"),
    ("Do you have any certifications?", "certifications"),
    ("Where are you based?", "location"),
    ("Have you built mobile apps with Flutter?", "flutter_mobile"),
]


@pytest.mark.parametrize(("question", "expected_intent"), EXPECTED_INTENT_CASES)
def test_matches_expected_intent(question: str, expected_intent: str) -> None:
    result = match_question(question, content_data=CONTENT)
    assert result["answer"] == FAQ_ANSWERS[expected_intent]
    assert result["action"] == FAQ_ACTIONS[expected_intent]
    assert result["suggestions"] == []


FALLBACK_CASES = [
    "What is the weather in Tokyo?",
    "Tell me a funny joke",
    "Give me a pasta recipe",
    "Who won the football match yesterday?",
    "What is the price of Bitcoin?",
    "What is the capital of France?",
    "Can you write a poem about stars?",
    "Wait, can you train a chair?",
    "!!! ??? ...",
    "   ",
]


@pytest.mark.parametrize("question", FALLBACK_CASES)
def test_unrelated_questions_hit_fallback(question: str) -> None:
    result = match_question(question, content_data=CONTENT)
    assert result["answer"] == FALLBACK_TEXT
    assert result["action"] is None
    assert len(result["suggestions"]) == 3
    assert all(isinstance(s, str) and s.strip() for s in result["suggestions"])


def test_ignored_keys_are_stripped() -> None:
    assert not _contains_ignored_keys(CONTENT)


def test_ignored_keys_never_matched_from_custom_content() -> None:
    synthetic = {
        "_note": "secret draft note",
        "fallback": "Fallback response.",
        "faq": [
            {
                "intent": "test",
                "keywords": ["alpha"],
                "answer": "Alpha answer.",
                "todo": "secret todo text",
            }
        ],
    }
    res_note = match_question("secret draft note", content_data=synthetic)
    assert res_note["answer"] == "Fallback response."
    res_ok = match_question("alpha", content_data=synthetic)
    assert res_ok["answer"] == "Alpha answer."


# ---------------------------------------------------------------------------
# FastAPI endpoint tests (requires httpx, optional if running matcher-only)
# ---------------------------------------------------------------------------

def test_fastapi_endpoints() -> None:
    pytest.importorskip("httpx")
    from fastapi.testclient import TestClient

    from api.index import app

    client = TestClient(app)

    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json() == {"status": "ok"}

    ok = client.post("/api/chat", json={"message": "What is LUMOS?"})
    assert ok.status_code == 200
    body = ok.json()
    assert body["answer"] == FAQ_ANSWERS["lumos"]
    assert body["action"] == "show_project:lumos"
    assert body["suggestions"] == []

    fallback = client.post("/api/chat", json={"message": "Tell me a joke"})
    assert fallback.status_code == 200
    fb_body = fallback.json()
    assert fb_body["answer"] == FALLBACK_TEXT
    assert fb_body["action"] is None
    assert len(fb_body["suggestions"]) == 3

    empty = client.post("/api/chat", json={"message": "   "})
    assert empty.status_code == 400
    assert "empty" in empty.json()["detail"].lower()

    too_long = client.post("/api/chat", json={"message": "a" * 201})
    assert too_long.status_code == 400
    assert "200" in too_long.json()["detail"]

    exact_limit = client.post("/api/chat", json={"message": "a" * 200})
    assert exact_limit.status_code == 200
