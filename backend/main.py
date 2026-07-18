"""
FastAPI application — CVD Risk Assessment Conversational System
"""

import json
import uuid
import os
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from dotenv import load_dotenv

from services.claude_service import ClaudeConversationService
from services.risk_service import risk_service

load_dotenv()

app = FastAPI(title="CVD Risk Assessment – Nigeria", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory session store  {session_id: [{"role": ..., "content": ...}, ...]}
sessions: dict[str, list] = {}

claude = ClaudeConversationService()

# ── schemas ────────────────────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    session_id: Optional[str] = None
    message: str
    language: Optional[str] = "auto"   # hint; Claude auto-detects anyway

class ChatResponse(BaseModel):
    session_id: str
    reply: str
    risk_result: Optional[dict] = None
    assessment_complete: bool = False

# ── routes ────────────────────────────────────────────────────────────────────

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "CVD Risk Assessment"}


@app.post("/api/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    # Create or retrieve session
    sid = req.session_id or str(uuid.uuid4())
    if sid not in sessions:
        sessions[sid] = []

    history = sessions[sid]

    # Ask Claude
    try:
        reply_text, risk_data = claude.chat(
            user_message=req.message,
            conversation_history=history,
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Claude API error: {exc}")

    # Update history with user turn
    history.append({"role": "user", "content": req.message})

    risk_result = None
    assessment_complete = False

    if risk_data:
        # Run ML predictions
        try:
            risk_result = risk_service.predict(risk_data)
            assessment_complete = True

            # Feed ML result back to Claude so it can explain it in user's language
            system_msg = f"SYSTEM_RISK_RESULT: {json.dumps(risk_result)}"
            explanation, _ = claude.chat(
                user_message="",          # placeholder; system_injection is used
                conversation_history=history + [
                    {"role": "assistant", "content": reply_text}
                ],
                system_injection=system_msg,
            )

            # Append Claude's risk explanation to the visible reply
            reply_text = reply_text + "\n\n" + explanation

            # Store the explanation turn in history
            history.append({"role": "assistant", "content": reply_text})
            history.append({"role": "user", "content": system_msg})
            history.append({"role": "assistant", "content": explanation})

        except FileNotFoundError as exc:
            raise HTTPException(status_code=503, detail=str(exc))
        except Exception as exc:
            # Don't crash; just return the Claude text without ML result
            risk_result = {"error": str(exc)}
    else:
        history.append({"role": "assistant", "content": reply_text})

    sessions[sid] = history

    return ChatResponse(
        session_id=sid,
        reply=reply_text,
        risk_result=risk_result,
        assessment_complete=assessment_complete,
    )


@app.post("/api/reset")
def reset(session_id: str):
    sessions.pop(session_id, None)
    return {"status": "reset", "session_id": session_id}


# ── serve frontend (React build) ───────────────────────────────────────────────

STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")

if os.path.isdir(STATIC_DIR):
    app.mount("/assets", StaticFiles(directory=os.path.join(STATIC_DIR, "assets")), name="assets")

    @app.get("/")
    def index():
        return FileResponse(os.path.join(STATIC_DIR, "index.html"))

    @app.get("/{full_path:path}")
    def catch_all(full_path: str):
        return FileResponse(os.path.join(STATIC_DIR, "index.html"))
