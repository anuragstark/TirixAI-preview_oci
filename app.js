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
const siteUrl = "https://tirixai.com/";
const shareUrl = "https://tirixai.com/launch";
const waitlistEndpoint = "https://script.google.com/macros/s/AKfycbzZFZDLJkXxcVTo9DiqxyBzlMAtO3afRNlpSOOcx8crYWnY-NxeLde7lxgdGcwuKTcF/exec";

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
