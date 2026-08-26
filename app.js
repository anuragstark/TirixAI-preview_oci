const prompts = [
  {
    type: "Cost pressure",
    text: "A team sends 1,200 simple summary requests. Premium models would burn budget fast.",
    route: "cost",
    reason: "Cost route keeps lightweight, high-volume work on cheaper providers first.",
  },
  {
    type: "Document question",
    text: "A user asks for the refund clause from an uploaded 40-page contract and needs sources.",
    route: "rag",
    reason: "RAG retrieves workspace documents before answering with evidence.",
  },
  {
    type: "Provider outage",
    text: "The primary provider starts returning 5xx errors during a live customer workflow.",
    route: "fallback",
    reason: "Fallback moves traffic to the next healthy provider and protects the user flow.",
  },
  {
    type: "Drift detected",
    text: "Evidently reports drift score 0.34. The threshold for action is 0.30.",
    route: "retrain",
    reason: "Retrain triggers the self-healing path when drift crosses the threshold.",
  },
  {
    type: "Sensitive request",
    text: "An enterprise workspace sends financial data through BYOK and needs traceability.",
    route: "audit",
    reason: "Audit preserves tenant, model, provider, and usage records for compliance.",
  },
  {
    type: "Noisy tenant",
    text: "One tenant starts exhausting shared provider limits and could affect everyone else.",
    route: "audit",
    reason: "Audit and tenant controls reveal the noisy tenant and protect shared capacity.",
  },
  {
    type: "Latency spike",
    text: "A model gets slow in one region. The request should continue with minimal delay.",
    route: "fallback",
    reason: "Fallback prioritizes resilience when a provider degrades.",
  },
  {
    type: "Knowledge refresh",
    text: "A new policy document lands in the workspace and must become searchable.",
    route: "rag",
    reason: "RAG handles ingestion, embedding, indexing, and retrieval.",
  },
];

const scoreEl = document.querySelector("#score");
const streakEl = document.querySelector("#streak");
const timerEl = document.querySelector("#timer");
const promptTypeEl = document.querySelector("#prompt-type");
const promptTextEl = document.querySelector("#prompt-text");
const startButton = document.querySelector("#start-game");
const messageEl = document.querySelector("#game-message");
const routeButtons = Array.from(document.querySelectorAll("[data-route]"));
const waitlistForm = document.querySelector("#waitlist-form");
const waitlistMessage = document.querySelector("#waitlist-message");
const emailInput = document.querySelector("#email");
const waitlistSubmit = waitlistForm.querySelector('button[type="submit"]');
const shareButton = document.querySelector("#share-site");
const consoleTabButtons = Array.from(document.querySelectorAll("[data-console-tab]"));
const consoleEyebrow = document.querySelector(".preview-toolbar p");
const consoleTitle = document.querySelector(".preview-toolbar strong");
const consoleBadge = document.querySelector(".preview-toolbar > span");
const providerCards = Array.from(document.querySelectorAll(".provider-row span"));
const consoleRows = Array.from(document.querySelectorAll(".console-table div"));
const healthScoreLabel = document.querySelector(".health-score span");
const healthScoreValue = document.querySelector(".health-score strong");
const healthScoreText = document.querySelector(".health-score p");
const healthSignals = Array.from(document.querySelectorAll(".health-signals div"));
const healthTimeline = Array.from(document.querySelectorAll(".health-timeline span"));
const siteUrl = "https://tirixai.com/";
const shareUrl = "https://tirixai.com/launch";
const waitlistEndpoint = "https://script.google.com/macros/s/AKfycbzZFZDLJkXxcVTo9DiqxyBzlMAtO3afRNlpSOOcx8crYWnY-NxeLde7lxgdGcwuKTcF/exec";

const consoleViews = {
  mlops: {
    eyebrow: "System health",
    title: "Self-healing loop armed",
    state: "ok",
    badge: "Source-aware preview",
    cards: ["28 sources ready", "HyDE gated by plan", "Fallback ready", "RAG metrics live"],
    rows: [
      ["Connected sources", "Plan-gated by type and limit"],
      ["Retrieval engine", "Dense + sparse + RRF merge"],
      ["Quality monitor", "HyDE, cache, fallback, and drift tracked"],
    ],
    score: ["Operational score", "98.7%", "All launch-preview services are inside policy thresholds."],
    signals: [
      ["Uptime", "99.94%"],
      ["RAG cache", "Redis"],
      ["Drift risk", "Low"],
      ["Policy checks", "Passed"],
    ],
    timeline: ["Drift scan completed", "Source sync verified", "PG fallback armed"],
  },
  gateway: {
    eyebrow: "LLM gateway",
    title: "Routing layer online",
    state: "ready",
    badge: "10-provider routing",
    cards: ["Cost strategy", "Performance route", "Fallback chain", "Auto selection"],
    rows: [
      ["Provider network", "OpenAI, Anthropic, Gemini, Bedrock, Vertex, Groq, Mistral, DeepSeek, Ollama"],
      ["Rate limiting", "Redis-backed distributed limits with Lua guards"],
      ["Key security", "AES-256-GCM encrypted BYOK storage"],
    ],
    score: ["Gateway score", "99.1%", "Traffic can route by cost, latency, availability, and fallback policy."],
    signals: [
      ["Active routes", "10"],
      ["Failover", "Ready"],
      ["Limiter", "Redis"],
      ["BYOK", "Encrypted"],
    ],
    timeline: ["Provider probe passed", "Fallback policy loaded", "Cost route selected"],
  },
  rag: {
    eyebrow: "Retrieval engine",
    title: "Hybrid RAG online",
    state: "indexed",
    badge: "Source-aware answers",
    cards: ["Dense vectors", "Sparse BM25", "HyDE recall", "PG fallback"],
    rows: [
      ["Search strategy", "Qdrant named vectors with dense + sparse retrieval"],
      ["Ranking", "Reciprocal Rank Fusion plus reranking"],
      ["Context packing", "Greedy token budget packing for stronger prompts"],
    ],
    score: ["Retrieval score", "92%", "RAG is built for exact-keyword recall, semantic recall, and fallback resilience."],
    signals: [
      ["Vector DB", "Qdrant"],
      ["Cache", "Redis"],
      ["HyDE", "Plan-gated"],
      ["Fallback", "Postgres"],
    ],
    timeline: ["Sparse index ready", "Embedding cache warm", "Context packed"],
  },
  sources: {
    eyebrow: "Connected sources",
    title: "28-source sync layer",
    state: "ready",
    badge: "Connector framework",
    cards: ["Docs and wikis", "Tickets and CRM", "Code and issues", "Databases"],
    rows: [
      ["Available connectors", "Drive, Notion, Slack, GitHub, Jira, S3, Salesforce, Snowflake, and more"],
      ["Sync controls", "Manual sync, hourly auto-sync, status, source metadata"],
      ["Plan controls", "Connector count limits and connector-type allowlists"],
    ],
    score: ["Source coverage", "28", "External knowledge can sync into the same governed RAG pipeline."],
    signals: [
      ["Credentials", "Encrypted"],
      ["Auto-sync", "Hourly"],
      ["Cleanup", "Linked vectors"],
      ["Limits", "Plan gated"],
    ],
    timeline: ["Connector tested", "Documents indexed", "Source metadata attached"],
  },
  audit: {
    eyebrow: "Audit trail",
    title: "Request trace ready",
    state: "visible",
    badge: "User-visible activity",
    cards: ["Request history", "Model trace", "Token usage", "Source citations"],
    rows: [
      ["Activity timeline", "View prompts, responses, model, provider, and timestamp"],
      ["Usage visibility", "Track tokens, estimated cost, and workspace consumption"],
      ["Source trace", "See which documents and connectors informed an answer"],
    ],
    score: ["Trace coverage", "97.4%", "Teams can inspect AI activity, usage, and source context from the workspace side."],
    signals: [
      ["Requests", "Tracked"],
      ["Tokens", "Visible"],
      ["Sources", "Cited"],
      ["Exports", "Ready"],
    ],
    timeline: ["Answer trace saved", "Usage report updated", "Source citations linked"],
  },
};

let score = 0;
let streak = 0;
let timeLeft = 45;
let activePrompt = null;
let gameActive = false;
let timerId = null;
let promptIndex = 0;

function shufflePrompts() {
  promptIndex = Math.floor(Math.random() * prompts.length);
}

function setGamePrompt() {
  activePrompt = prompts[promptIndex % prompts.length];
  promptIndex += 1;
  promptTypeEl.textContent = activePrompt.type;
  promptTextEl.textContent = activePrompt.text;
  routeButtons.forEach((button) => {
    button.classList.remove("correct", "wrong");
    button.disabled = false;
  });
}

function updateHud() {
  scoreEl.textContent = String(score);
  streakEl.textContent = String(streak);
  timerEl.textContent = String(timeLeft);
}

function endGame() {
  gameActive = false;
  clearInterval(timerId);
  routeButtons.forEach((button) => {
    button.disabled = true;
    button.classList.remove("correct", "wrong");
  });
  startButton.textContent = "Play again";
  messageEl.textContent = `Final score: ${score}. ${score >= 90 ? "You kept the platform healthy. Join early access below." : "Run the loop again and protect the pipeline."}`;
  promptTypeEl.textContent = "Round complete";
  promptTextEl.textContent = "Tirix routed, retrieved, observed, and healed the AI pipeline.";
}

function startGame() {
  score = 0;
  streak = 0;
  timeLeft = 45;
  gameActive = true;
  startButton.textContent = "Restart";
  messageEl.textContent = "Choose the right operator move for each production signal.";
  shufflePrompts();
  updateHud();
  setGamePrompt();
  clearInterval(timerId);
  timerId = setInterval(() => {
    timeLeft -= 1;
    updateHud();
    if (timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

function handleRouteClick(event) {
  if (!gameActive || !activePrompt) return;

  const button = event.currentTarget;
  const selectedRoute = button.dataset.route;
  const isCorrect = selectedRoute === activePrompt.route;

  routeButtons.forEach((routeButton) => {
    routeButton.disabled = true;
    if (routeButton.dataset.route === activePrompt.route) {
      routeButton.classList.add("correct");
    }
  });

  if (isCorrect) {
    streak += 1;
    score += 10 + Math.min(streak * 2, 10);
    messageEl.textContent = activePrompt.reason;
  } else {
    streak = 0;
    button.classList.add("wrong");
    messageEl.textContent = `Not quite. ${activePrompt.reason}`;
  }

  updateHud();
  window.setTimeout(() => {
    if (gameActive) setGamePrompt();
  }, 760);
}

function setTimelineText(element, text) {
  const dot = element.querySelector("i");
  element.textContent = "";
  if (dot) element.append(dot);
  element.append(` ${text}`);
}

function renderConsoleView(tabName) {
  const view = consoleViews[tabName] || consoleViews.mlops;

  consoleEyebrow.textContent = view.eyebrow;
  consoleTitle.innerHTML = `${view.title} <span aria-hidden="true">${view.state}</span>`;
  consoleBadge.innerHTML = `<span aria-hidden="true">></span> ${view.badge}`;

  providerCards.forEach((card, index) => {
    card.textContent = view.cards[index] || "";
  });

  consoleRows.forEach((row, index) => {
    const [label, value] = view.rows[index] || ["", ""];
    const labelEl = row.querySelector("span");
    const valueEl = row.querySelector("strong");
    labelEl.textContent = label;
    valueEl.textContent = value;
  });

  healthScoreLabel.textContent = view.score[0];
  healthScoreValue.textContent = view.score[1];
  healthScoreText.textContent = view.score[2];

  healthSignals.forEach((signal, index) => {
    const [label, value] = view.signals[index] || ["", ""];
    signal.querySelector("span").textContent = label;
    signal.querySelector("strong").textContent = value;
  });

  healthTimeline.forEach((item, index) => {
    setTimelineText(item, view.timeline[index] || "");
  });

  consoleTabButtons.forEach((button) => {
    const isSelected = button.dataset.consoleTab === tabName;
    button.classList.toggle("selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

consoleTabButtons.forEach((button) => {
  button.setAttribute("aria-pressed", String(button.classList.contains("selected")));
  button.addEventListener("click", () => renderConsoleView(button.dataset.consoleTab));
});

routeButtons.forEach((button) => {
  button.disabled = true;
  button.addEventListener("click", handleRouteClick);
});

startButton.addEventListener("click", startGame);

shareButton.addEventListener("click", async () => {
  const shareData = {
    title: "Tirix AI",
    text: "Tirix AI is a self-healing enterprise AI platform with 28 data connectors, multi-provider LLM routing, and hybrid RAG.",
    url: shareUrl,
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
      return;
    }

    await navigator.clipboard.writeText(shareUrl);
    shareButton.textContent = "Copied";
    window.setTimeout(() => {
      shareButton.textContent = "Share";
    }, 1800);
  } catch (error) {
    shareButton.textContent = "Share";
  }
});

function loadWaitlistState() {
  const savedEmail = localStorage.getItem("tirix-waitlist-email");
  if (!savedEmail) return;

  emailInput.value = savedEmail;
  waitlistMessage.textContent = `You're already on the Tirix early access list with ${savedEmail}.`;
}

waitlistForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = emailInput.value.trim();
  if (!email) return;

  waitlistSubmit.disabled = true;
  waitlistSubmit.textContent = "Joining...";
  waitlistMessage.textContent = "Sending to the Tirix early access sheet...";

  const payload = {
    email,
    source: "tirix-hosted-demo",
    page: window.location.href,
    timestamp: new Date().toISOString(),
    game_score: score,
  };

  try {
    await fetch(waitlistEndpoint, {
      method: "POST",
      mode: "no-cors",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(payload),
    });
    localStorage.setItem("tirix-waitlist-email", email);
    waitlistMessage.textContent = "You're on the Tirix early access list. We'll let you know when launch access opens.";
    waitlistForm.reset();
  } catch (error) {
    waitlistMessage.textContent = "Could not reach Google Sheets. Please check the Apps Script deployment.";
  } finally {
    waitlistSubmit.disabled = false;
    waitlistSubmit.textContent = "Join waitlist";
  }
});

loadWaitlistState();
