// Exercise 12: Star Rating
// Complete the TODOs below

// TODO 1: Define your state object
const state = {
  maxStars: 5,
  rating: 0,
  hover: 0,
  labels: {
    1: "Needs major improvements",
    2: "Below expectations",
    3: "Meets expectations",
    4: "Exceeds expectations",
    5: "Outstanding experience",
  },
  feedback: "",
  responses: [5, 4, 4, 3, 5, 2, 4, 5, 3, 4, 5, 3],
  history: [],
  focus: null,
};

// TODO 2: Create updateState function
function updateState(changes) {
  Object.assign(state, changes);
  render();
}

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  const escapeHtml = (str) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const filledStars =
    state.hover > 0 ? state.hover : Math.round(state.rating);

  const stars = Array.from({ length: state.maxStars }, (_, index) => {
    const value = index + 1;
    const isActive = value <= filledStars;
    return `
      <button
        type="button"
        class="star ${isActive ? "active" : ""}"
        data-action="rate"
        data-value="${value}"
        aria-label="Rate ${value} out of ${state.maxStars}"
      >
        ${isActive ? "★" : "☆"}
      </button>
    `;
  }).join("");

  const average =
    state.responses.reduce((sum, value) => sum + value, 0) /
    state.responses.length;

  const distribution = Array.from({ length: state.maxStars }, (_, index) => {
    const score = index + 1;
    const count = state.responses.filter((value) => value === score).length;
    const percentage =
      state.responses.length === 0 ? 0 : Math.round((count / state.responses.length) * 100);
    return { score, count, percentage };
  }).reverse();

  const historyItems = state.history
    .map(
      (entry) => `
        <li>
          <span class="time">${entry.time}</span>
          <span class="detail">Rated ${entry.rating}★${
        entry.feedback ? ` · ${escapeHtml(entry.feedback)}` : ""
      }</span>
        </li>
      `
    )
    .join("");

  const feedbackLimit = 250;
  const feedbackLength = state.feedback.length;

  app.innerHTML = `
    <div class="rating-app">
      <header class="rating-header">
        <h2>Rate Your Experience</h2>
        <p>Share quick feedback to help us improve. Select a rating and optionally leave a note.</p>
      </header>

      <section class="rating-widget">
        <div class="stars" data-action="starGroup">
          ${stars}
        </div>
        <p class="rating-label">
          ${
            filledStars > 0
              ? `${filledStars}★ · ${escapeHtml(state.labels[filledStars])}`
              : "Select a star rating"
          }
        </p>
      </section>

      <section class="feedback-section">
        <label for="feedbackInput">Additional feedback <span class="optional">(optional)</span></label>
        <textarea
          id="feedbackInput"
          rows="4"
          maxlength="${feedbackLimit}"
          placeholder="What worked well? What could be better?"
        >${escapeHtml(state.feedback)}</textarea>
        <div class="feedback-meta">
          <span>${feedbackLength}/${feedbackLimit} characters</span>
          <button type="button" class="secondary" data-action="resetForm" ${
            state.rating === 0 && state.feedback.length === 0 ? "disabled" : ""
          }>Reset</button>
        </div>
      </section>

      <section class="actions">
        <button type="button" data-action="submitRating" ${
          state.rating === 0 ? "disabled" : ""
        }>Submit feedback</button>
      </section>

      <section class="summary">
        <div class="summary-stats">
          <div>
            <span class="average">${average.toFixed(1)}</span>
            <span class="label">Average rating</span>
          </div>
          <div>
            <span class="total">${state.responses.length}</span>
            <span class="label">Total responses</span>
          </div>
        </div>
        <ul class="distribution">
          ${distribution
            .map(
              (item) => `
                <li>
                  <span class="score">${item.score}★</span>
                  <div class="bar">
                    <div class="fill" style="width: ${item.percentage}%;"></div>
                  </div>
                  <span class="percent">${item.percentage}%</span>
                </li>
              `
            )
            .join("")}
        </ul>
      </section>

      <section class="history">
        <h3>Recent submissions</h3>
        <ul>
          ${
            historyItems ||
            `<li class="empty">Your feedback will appear here after submission.</li>`
          }
        </ul>
      </section>
    </div>
  `;

  if (state.focus === "feedback") {
    const textarea = document.getElementById("feedbackInput");
    if (textarea) {
      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    }
    state.focus = null;
  }
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

const currentTime = () =>
  new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

if (appEl) {
  appEl.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;

    const action = target.dataset.action;

    if (action === "rate") {
      const value = parseInt(target.dataset.value, 10);
      if (!Number.isFinite(value)) return;
      updateState({ rating: value });
      return;
    }

    if (action === "resetForm") {
      updateState({
        rating: 0,
        hover: 0,
        feedback: "",
      });
      return;
    }

    if (action === "submitRating") {
      if (state.rating === 0) return;
      const trimmed = state.feedback.trim();
      const entry = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        rating: state.rating,
        feedback: trimmed,
        time: currentTime(),
      };
      updateState({
        responses: [...state.responses, state.rating],
        history: [entry, ...state.history].slice(0, 6),
        feedback: "",
      });
    }
  });

  appEl.addEventListener("mouseover", (event) => {
    const star = event.target.closest(".star");
    if (!star) return;
    const value = parseInt(star.dataset.value, 10);
    if (!Number.isFinite(value)) return;
    updateState({ hover: value });
  });

  appEl.addEventListener("mouseout", (event) => {
    const starGroup = event.target.closest(".stars");
    if (!starGroup) return;
    const relatedStar = event.relatedTarget
      ? event.relatedTarget.closest(".star")
      : null;
    if (!relatedStar) {
      updateState({ hover: 0 });
    }
  });

  appEl.addEventListener("input", (event) => {
    if (event.target.matches("#feedbackInput")) {
      updateState({
        feedback: event.target.value.slice(0, 250),
        focus: "feedback",
      });
    }
  });
}

// TODO 5: Initial render
render();
