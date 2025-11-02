// Exercise 20: Quiz App
// Complete the TODOs below

const questions = [
  {
    id: "q1",
    prompt:
      "A product team wants to understand why activation dropped after a new onboarding flow launched. Which approach should they try first?",
    options: [
      "Add a follow-up onboarding email campaign",
      "Interview recently activated customers and map the journey",
      "Analyze monthly revenue cohorts for the last year",
      "Run an A/B test on pricing plans",
    ],
    answer: 1,
    rationale:
      "Qualitative interviews reveal context for a sudden drop and help isolate friction points introduced in the new flow.",
  },
  {
    id: "q2",
    prompt:
      "A success director wants to reduce churn by identifying signals 30 days before renewal. Which metric is most predictive?",
    options: [
      "Percentage of users completing onboarding",
      "Number of support tickets during the last quarter",
      "Adoption of core features tied to the value proposition",
      "Marketing email open rate for lifecycle campaigns",
    ],
    answer: 2,
    rationale:
      "Usage of the core features that deliver value correlates strongly with retention and is the leading indicator to track.",
  },
  {
    id: "q3",
    prompt:
      "You are planning a beta. Which experiment design best balances learning speed with delivery risk?",
    options: [
      "Invite all customers in the target segment at once for broad feedback",
      "Launch silently to internal stakeholders and wait one month",
      "Pilot with a small cohort that mirrors the target persona and iterate quickly",
      "Ship to production behind a feature flag but keep it off",
    ],
    answer: 2,
    rationale:
      "A focused cohort that reflects the persona surfaces realistic feedback while keeping risk low and iteration fast.",
  },
  {
    id: "q4",
    prompt:
      "A cross-functional squad struggles with decision paralysis. Which ritual encourages faster alignment?",
    options: [
      "Weekly readouts to executives",
      "Async project documentation maintained monthly",
      "Mid-sprint working sessions with a decision owner identified",
      "Daily status emails summarizing blockers",
    ],
    answer: 2,
    rationale:
      "Real-time working sessions with an empowered decision owner reduce context switching and clarify the next steps quickly.",
  },
  {
    id: "q5",
    prompt:
      "Usage analytics show a feature is heavily adopted but receives low satisfaction scores. What's the best next step?",
    options: [
      "Sunset the feature due to negative feedback",
      "Prioritize reliability improvements and fast follow fixes",
      "Add more advanced capabilities to increase satisfaction",
      "Pause development until a replacement is ready",
    ],
    answer: 1,
    rationale:
      "High adoption paired with low satisfaction signals friction. Stabilizing and improving reliability protects value already being delivered.",
  },
];

// TODO 1: Define your state object
const state = {
  currentIndex: 0,
  selections: {},
  flagged: [],
  started: false,
  completed: false,
  score: 0,
  elapsedMs: 0,
  startedAt: null,
  reviewMode: false,
  focusField: null,
};

// TODO 2: Create updateState function
function updateState(changes) {
  Object.assign(state, changes);
  render();
}

const escapeHtml = (str) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatDuration = (ms) => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
};

const answeredCount = () => Object.keys(state.selections).length;

const computeScore = () =>
  questions.reduce((total, question) => {
    const selected = state.selections[question.id];
    return selected === question.answer ? total + 1 : total;
  }, 0);

let timerRef = null;

const startTimer = () => {
  if (timerRef !== null) return;
  timerRef = setInterval(() => {
    if (!state.started || state.completed || !state.startedAt) return;
    updateState({ elapsedMs: Date.now() - state.startedAt });
  }, 1000);
};

const stopTimer = () => {
  if (timerRef !== null) {
    clearInterval(timerRef);
    timerRef = null;
  }
};

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  if (!state.started) {
    app.innerHTML = `
      <div class="quiz-app">
        <header class="intro">
          <h1>Product Strategy Readiness</h1>
          <p>Five scenario-based questions. Expect prioritisation, discovery, and execution topics. You can flag items to revisit before submitting.</p>
          <ul class="details">
            <li>Total questions: ${questions.length}</li>
            <li>Passing score: 4 / ${questions.length}</li>
            <li>Time allowed: unlimited (track your pace)</li>
          </ul>
          <button type="button" data-action="start">Begin quiz</button>
        </header>
      </div>
    `;
    return;
  }

  if (state.completed) {
    const score = state.score;
    const passing = score >= 4;
    const summary = questions
      .map((question, index) => {
        const selected = state.selections[question.id];
        const correct = selected === question.answer;
        const flagged = state.flagged.includes(question.id);
        const options = question.options
          .map((option, optionIndex) => {
            const isCorrect = optionIndex === question.answer;
            const isSelected = optionIndex === selected;
            const status = isCorrect
              ? "correct"
              : isSelected
              ? "incorrect"
              : "";
            return `
              <li class="${status}">
                <span class="choice-label">${String.fromCharCode(
                  65 + optionIndex
                )}.</span>
                <span>${escapeHtml(option)}</span>
              </li>
            `;
          })
          .join("");
        return `
          <article class="review-card ${correct ? "pass" : "fail"}">
            <header>
              <h3>${index + 1}. ${escapeHtml(question.prompt)}</h3>
              <span>${correct ? "Correct" : "Incorrect"}${
          flagged ? " · Flagged" : ""
        }</span>
            </header>
            <ul class="options">${options}</ul>
            <p class="rationale">${escapeHtml(question.rationale)}</p>
          </article>
        `;
      })
      .join("");

    app.innerHTML = `
      <div class="quiz-app completed">
        <header class="summary">
          <h1>Quiz results</h1>
          <div class="score ${passing ? "pass" : "fail"}">
            <span>${score}/${questions.length}</span>
            <p>${passing ? "Strong signals you are ready." : "Review the scenarios and try again."}</p>
          </div>
          <div class="meta">
            <span>Time: <strong>${formatDuration(state.elapsedMs)}</strong></span>
            <span>Answered: <strong>${answeredCount()}</strong></span>
            <span>Flagged: <strong>${state.flagged.length}</strong></span>
          </div>
          <div class="actions">
            <button type="button" data-action="retake">Retake quiz</button>
            <button type="button" data-action="toggleReview">
              ${state.reviewMode ? "Hide explanations" : "Show explanations"}
            </button>
          </div>
        </header>
        ${
          state.reviewMode
            ? `<section class="review">${summary}</section>`
            : ""
        }
      </div>
    `;
    return;
  }

  const question = questions[state.currentIndex];
  const selected = state.selections[question.id];
  const flagged = state.flagged.includes(question.id);

  const options = question.options
    .map((option, optionIndex) => {
      const checked = selected === optionIndex ? "checked" : "";
      return `
        <label class="option ${checked ? "selected" : ""}">
          <input
            type="radio"
            name="option"
            value="${optionIndex}"
            data-action="select"
            ${checked}
          >
          <span class="choice-label">${String.fromCharCode(
            65 + optionIndex
          )}</span>
          <span>${escapeHtml(option)}</span>
        </label>
      `;
    })
    .join("");

  app.innerHTML = `
    <div class="quiz-app in-progress">
      <header class="top-bar">
        <div class="progress">
          <span>Question ${state.currentIndex + 1} of ${questions.length}</span>
          <div class="bar">
            <div class="fill" style="width: ${
              ((state.currentIndex + 1) / questions.length) * 100
            }%;"></div>
          </div>
        </div>
        <div class="stats">
          <span>Answered: ${answeredCount()}/${questions.length}</span>
          <span>Flagged: ${state.flagged.length}</span>
          <span>Time: ${formatDuration(state.elapsedMs)}</span>
        </div>
      </header>

      <section class="question">
        <h2>${escapeHtml(question.prompt)}</h2>
        <div class="options">${options}</div>
      </section>

      <footer class="actions">
        <div class="left">
          <button type="button" data-action="flag">
            ${flagged ? "Remove flag" : "Flag for review"}
          </button>
        </div>
        <div class="right">
          <button type="button" data-action="prev" ${
            state.currentIndex === 0 ? "disabled" : ""
          }>Back</button>
          <button type="button" data-action="${
            state.currentIndex === questions.length - 1 ? "submit" : "next"
          }" ${
    selected === undefined ? "disabled" : ""
  }>${state.currentIndex === questions.length - 1 ? "Submit" : "Next"}</button>
        </div>
      </footer>
    </div>
  `;
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

if (appEl) {
  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const action = button.dataset.action;

    if (action === "start") {
      updateState({
        started: true,
        startedAt: Date.now(),
        elapsedMs: 0,
      });
      startTimer();
      return;
    }

    if (action === "prev") {
      if (state.currentIndex === 0) return;
      updateState({ currentIndex: state.currentIndex - 1 });
      return;
    }

    if (action === "next") {
      if (state.currentIndex >= questions.length - 1) return;
      updateState({ currentIndex: state.currentIndex + 1 });
      return;
    }

    if (action === "flag") {
      const questionId = questions[state.currentIndex].id;
      const flagged = state.flagged.includes(questionId)
        ? state.flagged.filter((id) => id !== questionId)
        : [...state.flagged, questionId];
      updateState({ flagged });
      return;
    }

    if (action === "submit") {
      const score = computeScore();
      stopTimer();
      updateState({
        completed: true,
        score,
      });
      return;
    }

    if (action === "retake") {
      stopTimer();
      updateState({
        currentIndex: 0,
        selections: {},
        flagged: [],
        started: false,
        completed: false,
        score: 0,
        elapsedMs: 0,
        startedAt: null,
        reviewMode: false,
      });
      return;
    }

    if (action === "toggleReview") {
      updateState({ reviewMode: !state.reviewMode });
    }
  });

  appEl.addEventListener("change", (event) => {
    if (event.target.dataset.action === "select") {
      const value = parseInt(event.target.value, 10);
      const questionId = questions[state.currentIndex].id;
      updateState({
        selections: { ...state.selections, [questionId]: value },
      });
    }
  });
}

// TODO 5: Initial render
render();
