// Exercise 8: Tabs Component
// Complete the TODOs below

// TODO 1: Define your state object
const state = {
  tabs: [
    {
      id: "overview",
      title: "Overview",
      icon: "📋",
      content:
        "Welcome to the tabs component. Switch between tabs to explore different layouts and features.",
      closable: false,
    },
    {
      id: "analytics",
      title: "Analytics",
      icon: "📊",
      content:
        "Visualize metrics and KPIs. Use this area to surface charts, funnels, and performance indicators.",
      closable: false,
    },
    {
      id: "team",
      title: "Team",
      icon: "🧑‍🤝‍🧑",
      content:
        "Collaborate with teammates. Share updates, assign tasks, and review activity in one place.",
      closable: true,
    },
  ],
  activeId: "overview",
  history: [],
  addForm: {
    title: "",
    content: "",
  },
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

  if (!state.tabs.some((tab) => tab.id === state.activeId)) {
    if (state.tabs.length > 0) {
      state.activeId = state.tabs[0].id;
    } else {
      state.activeId = "";
    }
  }

  const activeTab = state.tabs.find((tab) => tab.id === state.activeId) || null;

  const tabButtons = state.tabs
    .map(
      (tab) => `
        <button
          type="button"
          class="tab-btn ${tab.id === state.activeId ? "active" : ""}"
          data-action="activate"
          data-id="${tab.id}"
        >
          <span class="icon">${tab.icon}</span>
          <span>${escapeHtml(tab.title)}</span>
          ${
            tab.closable
              ? `<span class="close" data-action="close" data-id="${tab.id}" aria-label="Close tab">✖</span>`
              : ""
          }
        </button>
      `
    )
    .join("");

  const historyItems = state.history
    .map(
      (entry) => `
        <li>
          <span class="time">${entry.time}</span>
          <span class="label">${escapeHtml(entry.title)}</span>
        </li>
      `
    )
    .join("");

  app.innerHTML = `
    <div class="tabs-app">
      <header class="tabs-header">
        <h2>Dynamic Tabs Playground</h2>
        <p>Manage tabs, reorder them, and create custom views.</p>
      </header>

      <div class="tabs-container">
        <div class="tab-list">${tabButtons}</div>
        ${
          activeTab
            ? `
              <div class="tab-toolbar">
                <div>
                  <button type="button" data-action="moveLeft" data-id="${activeTab.id}" ${
                state.tabs[0].id === activeTab.id ? "disabled" : ""
              }>Move Left</button>
                  <button type="button" data-action="moveRight" data-id="${activeTab.id}" ${
                state.tabs[state.tabs.length - 1].id === activeTab.id
                  ? "disabled"
                  : ""
              }>Move Right</button>
                </div>
                <div class="tab-meta">
                  <span>Tab ID: ${activeTab.id}</span>
                  <span>Closable: ${activeTab.closable ? "Yes" : "No"}</span>
                </div>
              </div>
              <article class="tab-panel">
                <h3>${escapeHtml(activeTab.icon)} ${escapeHtml(
                activeTab.title
              )}</h3>
                <p>${escapeHtml(activeTab.content)}</p>
              </article>
            `
            : `<article class="tab-panel empty">No tabs available. Create one below.</article>`
        }
      </div>

      <section class="create-tab">
        <h3>Create Custom Tab</h3>
        <form id="tabForm">
          <label>
            Title
            <input type="text" name="title" value="${escapeHtml(
              state.addForm.title
            )}" placeholder="Tab title">
          </label>
          <label>
            Content
            <textarea name="content" rows="3" placeholder="Write the content for this tab...">${escapeHtml(
              state.addForm.content
            )}</textarea>
          </label>
          <button type="submit">Add Tab</button>
        </form>
      </section>

      <section class="history">
        <div class="history-header">
          <h3>Recently Visited</h3>
          <button type="button" class="secondary" data-action="clearHistory" ${
            state.history.length === 0 ? "disabled" : ""
          }>Clear</button>
        </div>
        <ul class="history-list">
          ${
            historyItems ||
            `<li class="empty">Switch between tabs to build history.</li>`
          }
        </ul>
      </section>
    </div>
  `;
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

const timestamp = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

const pushHistory = (tab) => {
  const entry = {
    id: `${tab.id}-${Date.now()}`,
    title: tab.title,
    time: timestamp(),
  };
  return [entry, ...state.history].slice(0, 10);
};

if (appEl) {
  appEl.addEventListener("click", (event) => {
    const closeBtn = event.target.closest(".close");
    if (closeBtn) {
      const id = closeBtn.dataset.id;
      if (!id) return;
      const tab = state.tabs.find((item) => item.id === id);
      if (!tab || !tab.closable) return;
      const remaining = state.tabs.filter((item) => item.id !== id);
      const nextActive =
        state.activeId === id
          ? remaining[0]?.id ?? ""
          : state.activeId;
      updateState({
        tabs: remaining,
        activeId: nextActive,
      });
      return;
    }

    const button = event.target.closest("button");
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "activate" && id) {
      if (state.activeId === id) return;
      const tab = state.tabs.find((item) => item.id === id);
      if (!tab) return;
      updateState({
        activeId: id,
        history: pushHistory(tab),
      });
      return;
    }

    if (action === "moveLeft" && id) {
      const index = state.tabs.findIndex((tab) => tab.id === id);
      if (index <= 0) return;
      const nextTabs = [...state.tabs];
      const [current] = nextTabs.splice(index, 1);
      nextTabs.splice(index - 1, 0, current);
      updateState({ tabs: nextTabs });
      return;
    }

    if (action === "moveRight" && id) {
      const index = state.tabs.findIndex((tab) => tab.id === id);
      if (index === -1 || index >= state.tabs.length - 1) return;
      const nextTabs = [...state.tabs];
      const [current] = nextTabs.splice(index, 1);
      nextTabs.splice(index + 1, 0, current);
      updateState({ tabs: nextTabs });
      return;
    }

    if (action === "clearHistory") {
      if (state.history.length === 0) return;
      updateState({ history: [] });
    }
  });

  appEl.addEventListener("input", (event) => {
    if (event.target.closest("#tabForm")) {
      if (event.target.name === "title") {
        state.addForm.title = event.target.value;
      } else if (event.target.name === "content") {
        state.addForm.content = event.target.value;
      }
    }
  });

  appEl.addEventListener("submit", (event) => {
    if (event.target.matches("#tabForm")) {
      event.preventDefault();
      const title = state.addForm.title.trim();
      const content = state.addForm.content.trim();
      if (!title || !content) return;
      const newTab = {
        id: `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()
          .toString(16)
          .slice(4)}`,
        title,
        icon: "⭐",
        content,
        closable: true,
      };
      updateState({
        tabs: [...state.tabs, newTab],
        activeId: newTab.id,
        history: pushHistory(newTab),
        addForm: { title: "", content: "" },
      });
    }
  });
}

// TODO 5: Initial render
render();
