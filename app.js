const prompts = [
  {
    type: "Budget task",
    text: "Summarize a short internal update for 200 teammates.",
    route: "cost",
    reason: "Cost route is best for simple, high-volume work.",
  },
  {
    type: "Deep answer",
    text: "Analyze a legal policy draft and explain the risk clearly.",
    route: "performance",
    reason: "Performance route is best for complex reasoning.",
  },
  {
    type: "Knowledge request",
    text: "Answer a question using an uploaded contract and cite sources.",
    route: "rag",
    reason: "RAG route retrieves document context first.",
  },
  {
    type: "Provider outage",
    text: "The primary model is down. Keep the chat experience alive.",
    route: "fallback",
    reason: "Fallback route keeps requests moving during outages.",
  },
  {
    type: "Fast brainstorm",
    text: "Generate ten campaign names for a small product launch.",
    route: "cost",
    reason: "Cost route handles lightweight creative work efficiently.",
  },
  {
    type: "Executive brief",
    text: "Compare three vendors and recommend the strongest option.",
    route: "performance",
    reason: "Performance route is better for careful comparison.",
  },
  {
    type: "Document search",
    text: "Find the refund clause in a 40-page PDF.",
    route: "rag",
    reason: "RAG route grounds the answer in uploaded files.",
  },
  {
    type: "Reliability check",
    text: "A provider is slow in one region. Continue with minimal delay.",
    route: "fallback",
    reason: "Fallback route prioritizes resilience.",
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
  messageEl.textContent = `Final score: ${score}. ${score >= 90 ? "Launch operator material." : "Warm up again and beat it."}`;
  promptTypeEl.textContent = "Round complete";
  promptTextEl.textContent = "Tirix kept the queue moving. Nice routing.";
}

function startGame() {
  score = 0;
  streak = 0;
  timeLeft = 45;
  gameActive = true;
  startButton.textContent = "Restart";
  messageEl.textContent = "Choose the best route for each incoming request.";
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

function loadWaitlistState() {
  const savedEmail = localStorage.getItem("tirix-waitlist-email");
  if (!savedEmail) return;

  emailInput.value = savedEmail;
  waitlistMessage.textContent = `This browser remembers ${savedEmail}. Submit again if it is missing from the sheet.`;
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
