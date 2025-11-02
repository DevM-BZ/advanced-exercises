// Exercise 17: Undo/Redo System
// Complete the TODOs below

const initialItems = [
  {
    id: "inbox-zero",
    title: "Inbox zero sweep",
    notes: "Triage customer feedback tickets and highlight trends.",
    completed: false,
  },
  {
    id: "roadmap-review",
    title: "Roadmap review prep",
    notes: "Update metrics slides and gather experiment outcomes.",
    completed: false,
  },
  {
    id: "sync",
    title: "CX sync playback",
    notes: "Share call recording and capture action items.",
    completed: true,
  },
];

const clone = (value) => JSON.parse(JSON.stringify(value));

const createLogEntry = (message) => ({
  id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
  message,
  time: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }),
});

// TODO 1: Define your state object
const state = {
  past: [],
  present: {
    items: clone(initialItems),
  },
  future: [],
  draft: "",
  filter: "all",
  log: [],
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

const applyFilter = (items, filter) => {
  if (filter === "active") return items.filter((item) => !item.completed);
  if (filter === "completed") return items.filter((item) => item.completed);
  return items;
};

const commit = (nextItems, message) => {
  const past = [...state.past, clone(state.present)].slice(-20);
  const future = [];
  const log =
    message && message.trim().length > 0
      ? [createLogEntry(message), ...state.log].slice(0, 10)
      : state.log;
  updateState({
    past,
    present: { items: clone(nextItems) },
    future,
    log,
  });
};

const undo = () => {
  if (state.past.length === 0) return;
  const past = [...state.past];
  const previous = past.pop();
  const future = [clone(state.present), ...state.future].slice(0, 20);
  updateState({
    past,
    present: clone(previous),
    future,
  });
};

const redo = () => {
  if (state.future.length === 0) return;
  const future = [...state.future];
  const next = future.shift();
  const past = [...state.past, clone(state.present)].slice(-20);
  updateState({
    past,
    present: clone(next),
    future,
  });
};

const clearAll = () => {
  if (state.present.items.length === 0) return;
  commit([], "Cleared all tasks");
};

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  const visibleItems = applyFilter(state.present.items, state.filter);

  const listMarkup = visibleItems
    .map(
      (item) => `
        <li class="${item.completed ? "completed" : ""}">
          <label>
            <input
              type="checkbox"
              data-action="toggle"
              data-id="${item.id}"
              ${item.completed ? "checked" : ""}
            >
            <span>
              <strong>${escapeHtml(item.title)}</strong>
              <small>${escapeHtml(item.notes)}</small>
            </span>
          </label>
          <button type="button" data-action="remove" data-id="${item.id}">Remove</button>
        </li>
      `
    )
    .join("");

  const logMarkup = state.log
    .map(
      (entry) => `
        <li>
          <span class="time">${entry.time}</span>
          <span>${escapeHtml(entry.message)}</span>
        </li>
      `
    )
    .join("");

  app.innerHTML = `
    <div class="undo-app">
      <header>
        <h1>Session Planner with Undo/Redo</h1>
        <p>Track updates, experiment with ideas, and reverse any step instantly.</p>
      </header>

      <section class="controls">
        <div class="input-group">
          <input
            type="text"
            id="itemInput"
            placeholder="Capture next action..."
            value="${escapeHtml(state.draft)}"
          >
          <button type="button" data-action="add" ${
            state.draft.trim().length === 0 ? "disabled" : ""
          }>Add</button>
        </div>
        <div class="buttons">
          <button type="button" data-action="undo" ${
            state.past.length === 0 ? "disabled" : ""
          }>Undo (${state.past.length})</button>
          <button type="button" data-action="redo" ${
            state.future.length === 0 ? "disabled" : ""
          }>Redo (${state.future.length})</button>
          <button type="button" class="secondary" data-action="clear" ${
            state.present.items.length === 0 ? "disabled" : ""
          }>Clear all</button>
        </div>
        <div class="filters">
          <span>Show:</span>
          <button type="button" data-action="filter" data-filter="all" ${
            state.filter === "all" ? "class='active'" : ""
          }>All</button>
          <button type="button" data-action="filter" data-filter="active" ${
            state.filter === "active" ? "class='active'" : ""
          }>Active</button>
          <button type="button" data-action="filter" data-filter="completed" ${
            state.filter === "completed" ? "class='active'" : ""
          }>Completed</button>
        </div>
      </section>

      <section class="list-section">
        <ul class="items">
          ${
            listMarkup ||
            `<li class="empty">Nothing here yet. Add something or use undo to restore.</li>`
          }
        </ul>
      </section>

      <section class="timeline">
        <h2>Activity Log</h2>
        <ul>
          ${
            logMarkup ||
            `<li class="empty">Actions will appear here as you edit the list.</li>`
          }
        </ul>
      </section>
    </div>
  `;

  if (state.focusField === "itemInput") {
    const input = document.getElementById("itemInput");
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
    state.focusField = null;
  }
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

if (appEl) {
  appEl.addEventListener("input", (event) => {
    if (event.target.matches("#itemInput")) {
      updateState({ draft: event.target.value, focusField: "itemInput" });
    }
  });

  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const action = button.dataset.action;

    if (action === "add") {
      const text = state.draft.trim();
      if (!text) return;
      const newItem = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        title: text,
        notes: "Newly captured item.",
        completed: false,
      };
      commit([...state.present.items, newItem], `Added "${text}"`);
      updateState({ draft: "", focusField: "itemInput" });
      return;
    }

    if (action === "undo") {
      undo();
      return;
    }

    if (action === "redo") {
      redo();
      return;
    }

    if (action === "clear") {
      clearAll();
      return;
    }

    if (action === "remove") {
      const id = button.dataset.id;
      const item = state.present.items.find((entry) => entry.id === id);
      if (!item) return;
      const remaining = state.present.items.filter(
        (entry) => entry.id !== id
      );
      commit(remaining, `Removed "${item.title}"`);
      return;
    }

    if (action === "filter") {
      updateState({ filter: button.dataset.filter });
    }
  });

  appEl.addEventListener("input", (event) => {
    if (event.target.dataset.action === "toggle") {
      const id = event.target.dataset.id;
      const updated = state.present.items.map((item) =>
        item.id === id ? { ...item, completed: event.target.checked } : item
      );
      const item = state.present.items.find((entry) => entry.id === id);
      commit(
        updated,
        item
          ? `${event.target.checked ? "Completed" : "Reopened"} "${
              item.title
            }"`
          : ""
      );
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey) {
      if (event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      } else if (event.key.toLowerCase() === "y") {
        event.preventDefault();
        redo();
      }
    }
  });
}

// TODO 5: Initial render
render();
