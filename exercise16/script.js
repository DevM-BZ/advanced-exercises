// Exercise 16: Drag & Drop List
// Complete the TODOs below

const initialItems = [
  {
    id: "discovery",
    title: "Run discovery interviews",
    owner: "Ava",
    category: "Research",
    priority: "High",
    notes: "Schedule 5 customer calls focused on onboarding.",
    due: "Today",
    completed: false,
  },
  {
    id: "personas",
    title: "Update personas deck",
    owner: "Theo",
    category: "Research",
    priority: "Medium",
    notes: "Incorporate latest retention analysis.",
    due: "Tomorrow",
    completed: false,
  },
  {
    id: "journey-map",
    title: "Journey map workshop",
    owner: "Mia",
    category: "Design",
    priority: "High",
    notes: "Invite product + success leads, capture friction points.",
    due: "Friday",
    completed: false,
  },
  {
    id: "prototype",
    title: "Prototype new onboarding flow",
    owner: "Liam",
    category: "Design",
    priority: "High",
    notes: "Focus on activation metrics and time-to-value.",
    due: "Next week",
    completed: false,
  },
  {
    id: "handoff",
    title: "Engineering handoff",
    owner: "Priya",
    category: "Development",
    priority: "Medium",
    notes: "Compile specs, annotate edge cases, and ship to build squad.",
    due: "In 10 days",
    completed: false,
  },
  {
    id: "qa-review",
    title: "QA acceptance testing",
    owner: "Jordan",
    category: "Development",
    priority: "Low",
    notes: "Validate analytics events and cross-browser behaviour.",
    due: "In 2 weeks",
    completed: false,
  },
];

const priorityRank = {
  High: 3,
  Medium: 2,
  Low: 1,
};

// TODO 1: Define your state object
const state = {
  items: [...initialItems],
  filter: "all",
  draggingId: null,
  dropIndicator: null,
  history: [],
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

const filteredItems = () =>
  state.items.filter((item) => {
    if (state.filter === "active") return !item.completed;
    if (state.filter === "completed") return item.completed;
    return true;
  });

const createHistoryEntry = (message) => ({
  id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
  message,
  time: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }),
});

const reorderItems = (sourceId, indicator) => {
  if (!indicator) return state.items;
  if (indicator.id === sourceId) return state.items;
  const clone = [...state.items];
  const fromIndex = clone.findIndex((item) => item.id === sourceId);
  if (fromIndex === -1) return state.items;
  const [moved] = clone.splice(fromIndex, 1);
  let insertIndex = clone.length;
  if (indicator.id !== "end") {
    const targetIndex = clone.findIndex((item) => item.id === indicator.id);
    if (targetIndex === -1) {
      insertIndex = clone.length;
    } else {
      insertIndex =
        indicator.position === "before" ? targetIndex : targetIndex + 1;
    }
  }
  if (insertIndex < 0) insertIndex = 0;
  if (insertIndex > clone.length) insertIndex = clone.length;
  clone.splice(insertIndex, 0, moved);
  return clone;
};

const summarizeMove = (sourceId, indicator) => {
  const source = state.items.find((item) => item.id === sourceId);
  if (!source) return null;
  if (!indicator || indicator.id === sourceId) return null;
  if (indicator.id === "end") {
    return `Moved "${source.title}" to the end of the list`;
  }
  const target = state.items.find((item) => item.id === indicator.id);
  if (!target) return null;
  return `Placed "${source.title}" ${indicator.position} "${target.title}"`;
};

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  const visibleItems = filteredItems();
  const progress =
    state.items.length === 0
      ? 0
      : Math.round(
          (state.items.filter((item) => item.completed).length /
            state.items.length) *
            100
        );

  const buildDropIndicator = (position) =>
    `<li class="drop-indicator ${position}"><span></span></li>`;

  const listMarkup = [];
  visibleItems.forEach((item) => {
    if (
      state.dropIndicator &&
      state.dropIndicator.id === item.id &&
      state.dropIndicator.position === "before"
    ) {
      listMarkup.push(buildDropIndicator("before"));
    }

    listMarkup.push(`
      <li
        class="card ${state.draggingId === item.id ? "dragging" : ""} ${
      item.completed ? "completed" : ""
    }"
        data-id="${item.id}"
        draggable="true"
      >
        <div class="handle" data-action="dragHandle">☰</div>
        <div class="content">
          <header>
            <div>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.notes)}</p>
            </div>
            <div class="meta">
              <span class="chip priority ${item.priority.toLowerCase()}">${
      item.priority
    }</span>
              <span class="chip category">${escapeHtml(item.category)}</span>
            </div>
          </header>
          <footer>
            <label>
              <input
                type="checkbox"
                data-action="toggleComplete"
                data-id="${item.id}"
                ${item.completed ? "checked" : ""}
              >
              Mark complete
            </label>
            <span class="details">
              <span>Owner: ${escapeHtml(item.owner)}</span>
              <span>Due: ${escapeHtml(item.due)}</span>
            </span>
          </footer>
        </div>
      </li>
    `);

    if (
      state.dropIndicator &&
      state.dropIndicator.id === item.id &&
      state.dropIndicator.position === "after"
    ) {
      listMarkup.push(buildDropIndicator("after"));
    }
  });

  if (state.dropIndicator && state.dropIndicator.id === "end") {
    listMarkup.push(buildDropIndicator("after"));
  }

  const historyMarkup = state.history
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
    <div class="dragdrop-app">
      <header class="board-header">
        <h1>Team Priority Stack</h1>
        <div class="summary">
          <span>${state.items.filter((item) => !item.completed).length} active</span>
          <span>${state.items.filter((item) => item.completed).length} completed</span>
          <span>${progress}% complete</span>
        </div>
        <div class="filters">
          <button
            type="button"
            class="${state.filter === "all" ? "active" : ""}"
            data-action="setFilter"
            data-filter="all"
          >All</button>
          <button
            type="button"
            class="${state.filter === "active" ? "active" : ""}"
            data-action="setFilter"
            data-filter="active"
          >Active</button>
          <button
            type="button"
            class="${state.filter === "completed" ? "active" : ""}"
            data-action="setFilter"
            data-filter="completed"
          >Completed</button>
        </div>
      </header>

      <section class="board">
        <ul class="list">
          ${listMarkup.join("") || `<li class="empty">No items for this view.</li>`}
        </ul>
      </section>

      <section class="history">
        <h2>Recent Activity</h2>
        <ul>
          ${
            historyMarkup ||
            `<li class="empty">Reorder items to capture changes here.</li>`
          }
        </ul>
      </section>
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
    if (action === "setFilter") {
      updateState({ filter: button.dataset.filter });
    }
  });

  appEl.addEventListener("input", (event) => {
    if (event.target.dataset.action === "toggleComplete") {
      const id = event.target.dataset.id;
      if (!id) return;
      const items = state.items.map((item) =>
        item.id === id ? { ...item, completed: event.target.checked } : item
      );
      updateState({ items });
    }
  });

  appEl.addEventListener("dragstart", (event) => {
    const card = event.target.closest("[data-id]");
    if (!card) return;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", card.dataset.id);
    updateState({
      draggingId: card.dataset.id,
      dropIndicator: null,
    });
  });

  appEl.addEventListener("dragover", (event) => {
    event.preventDefault();
    const card = event.target.closest("[data-id]");
    if (!card) {
      const list = event.target.closest(".list");
      if (list && state.dropIndicator?.id !== "end") {
        updateState({ dropIndicator: { id: "end", position: "after" } });
      }
      return;
    }
    const { id } = card.dataset;
    if (!id || id === state.draggingId) return;
    const rect = card.getBoundingClientRect();
    const midpoint = rect.top + rect.height / 2;
    const position = event.clientY < midpoint ? "before" : "after";
    const current = state.dropIndicator;
    if (!current || current.id !== id || current.position !== position) {
      updateState({ dropIndicator: { id, position } });
    }
  });

  appEl.addEventListener("dragleave", (event) => {
    const list = event.target.closest(".list");
    if (!list && state.dropIndicator?.id !== "end") {
      updateState({ dropIndicator: null });
    }
  });

  appEl.addEventListener("drop", (event) => {
    event.preventDefault();
    const sourceId =
      state.draggingId || event.dataTransfer.getData("text/plain");
    if (!sourceId) return;
    const indicator = state.dropIndicator;
    const newItems = reorderItems(sourceId, indicator);
    const message = summarizeMove(sourceId, indicator);
    const history = message
      ? [createHistoryEntry(message), ...state.history].slice(0, 8)
      : state.history;
    updateState({
      items: newItems,
      draggingId: null,
      dropIndicator: null,
      history,
    });
  });

  appEl.addEventListener("dragend", () => {
    updateState({ draggingId: null, dropIndicator: null });
  });
}

// TODO 5: Initial render
render();
