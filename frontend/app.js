"use strict";

const API_BASE = "";   // same origin; change to http://localhost:8000 for dev

// ── state ────────────────────────────────────────────────────────────────────
let sessionId      = null;
let isWaiting      = false;
let assessmentDone = false;

// ── DOM refs ─────────────────────────────────────────────────────────────────
const chatMessages   = document.getElementById("chatMessages");
const chatForm       = document.getElementById("chatForm");
const userInput      = document.getElementById("userInput");
const sendBtn        = document.getElementById("sendBtn");
const typingIndicator= document.getElementById("typingIndicator");
const resetBtn       = document.getElementById("resetBtn");
const languageSelect = document.getElementById("languageSelect");
const resultsPlaceholder = document.getElementById("resultsPlaceholder");
const resultsContent     = document.getElementById("resultsContent");
const gaugeValue    = document.getElementById("gaugeValue");
const gaugeFill     = document.getElementById("gaugeFill");
const gaugeProb     = document.getElementById("gaugeProb");
const modelCards    = document.getElementById("modelCards");

// ── helpers ──────────────────────────────────────────────────────────────────

function markdownToHtml(text) {
  return text
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
    .replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>")
    .replace(/\*(.+?)\*/g,"<em>$1</em>")
    .replace(/\n{2,}/g,"</p><p>")
    .replace(/\n/g,"<br>")
    .replace(/^/,"<p>").replace(/$/, "</p>");
}

function addBubble(role, text) {
  const wrap = document.createElement("div");
  wrap.className = `bubble bubble-${role}`;

  if (role === "assistant") {
    const sender = document.createElement("div");
    sender.className = "bubble-sender";
    sender.textContent = "CardioCare AI";
    wrap.appendChild(sender);
  }

  const content = document.createElement("div");
  content.innerHTML = markdownToHtml(text);
  wrap.appendChild(content);

  chatMessages.appendChild(wrap);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return wrap;
}

function setWaiting(val) {
  isWaiting = val;
  sendBtn.disabled = val;
  userInput.disabled = val;
  typingIndicator.classList.toggle("hidden", !val);
  if (!val) chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ── risk result rendering ────────────────────────────────────────────────────

function renderRiskResult(result) {
  if (!result || result.error) return;

  const risk   = result.overall_risk;   // Low | Moderate | High
  const prob   = result.avg_cvd_prob;
  const cls    = risk.toLowerCase();

  // Gauge
  gaugeValue.textContent = risk;
  gaugeValue.className   = `gauge-value ${cls}`;
  gaugeFill.style.width  = `${Math.min(prob, 100)}%`;
  gaugeFill.className    = `gauge-fill ${cls}`;
  gaugeProb.textContent  = `Average CVD probability: ${prob}%`;

  // Model cards
  modelCards.innerHTML = "";
  const nameMap = {
    logistic_regression: "Logistic Regression",
    random_forest:       "Random Forest",
    svm:                 "Support Vector Machine (SVM)",
  };
  for (const [key, detail] of Object.entries(result.model_details || {})) {
    const card     = document.createElement("div");
    card.className = "model-card";
    const predCls  = detail.prediction.toLowerCase();
    card.innerHTML = `
      <div class="model-card-name">${nameMap[key] || key}</div>
      <div class="model-card-pred ${predCls}">${detail.prediction} Risk</div>
      <div class="model-card-prob">CVD probability: ${detail.probability_cvd}%</div>`;
    modelCards.appendChild(card);
  }

  // Show results panel
  resultsPlaceholder.classList.add("hidden");
  resultsContent.classList.remove("hidden");
}

// ── send message ─────────────────────────────────────────────────────────────

async function sendMessage(text) {
  if (!text.trim() || isWaiting || assessmentDone) return;
  text = text.trim();

  addBubble("user", text);
  userInput.value = "";
  userInput.style.height = "";
  setWaiting(true);

  try {
    const body = {
      message:    text,
      language:   languageSelect.value,
      session_id: sessionId,
    };

    const res = await fetch(`${API_BASE}/api/chat`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `HTTP ${res.status}`);
    }

    const data = await res.json();
    sessionId = data.session_id;

    addBubble("assistant", data.reply);

    if (data.risk_result) {
      renderRiskResult(data.risk_result);
    }

    if (data.assessment_complete) {
      assessmentDone = true;
      userInput.placeholder = "Assessment complete. Start a new session to reassess.";
    }
  } catch (err) {
    addBubble("assistant", `⚠ Error: ${err.message}. Please check your connection and try again.`);
  } finally {
    setWaiting(false);
  }
}

// ── welcome message ──────────────────────────────────────────────────────────

async function startSession() {
  sessionId      = null;
  assessmentDone = false;
  chatMessages.innerHTML = "";
  resultsPlaceholder.classList.remove("hidden");
  resultsContent.classList.add("hidden");
  userInput.placeholder = "Type your message here…";

  // Trigger initial greeting from Claude
  setWaiting(true);
  try {
    const res  = await fetch(`${API_BASE}/api/chat`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ message: "__START__", language: languageSelect.value }),
    });
    const data = await res.json();
    sessionId  = data.session_id;
    addBubble("assistant", data.reply);
  } catch {
    addBubble("assistant",
      "Welcome to CardioCare Nigeria! I'm here to help assess your cardiovascular risk. " +
      "Please tell me your age and sex to get started."
    );
  } finally {
    setWaiting(false);
  }
}

// ── events ───────────────────────────────────────────────────────────────────

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  sendMessage(userInput.value);
});

userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage(userInput.value);
  }
});

// Auto-resize textarea
userInput.addEventListener("input", () => {
  userInput.style.height = "auto";
  userInput.style.height = Math.min(userInput.scrollHeight, 120) + "px";
});

resetBtn.addEventListener("click", async () => {
  if (sessionId) {
    await fetch(`${API_BASE}/api/reset?session_id=${sessionId}`, { method: "POST" })
          .catch(() => {});
  }
  startSession();
});

// ── init ──────────────────────────────────────────────────────────────────────
startSession();
