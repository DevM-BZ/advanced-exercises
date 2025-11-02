// Exercise 9: Accordion Menu
// Complete the TODOs below

// TODO 1: Define your state object
const state = {
  sections: [
    {
      id: "introduction",
      title: "Introduction",
      summary:
        "Learn how the accordion pattern keeps complex content organized and accessible.",
      highlights: [
        "Why accordions improve scannability",
        "When to use collapsible sections",
        "Accessibility considerations",
      ],
      resources: ["Design guidelines", "Pattern checklist", "ARIA best practices"],
    },
    {
      id: "setup",
      title: "Project Setup",
      summary:
        "Configure your accordion with configuration-driven state and reusable components.",
      highlights: [
        "Define section metadata",
        "Connect state to UI",
        "Handle expansion logic cleanly",
      ],
      resources: ["Starter template", "State flow diagram"],
    },
    {
      id: "interactions",
      title: "User Interactions",
      summary:
        "Support search, multi-open toggles, and batch actions without losing simplicity.",
      highlights: [
        "Single vs multiple open modes",
        "Keyboard navigation tips",
        "Tracking user intent",
      ],
      resources: ["Interaction checklist", "Keyboard mapping"],
    },
    {
      id: "advanced",
      title: "Advanced Patterns",
      summary:
        "Extend the accordion with analytics, nested sections, and real-time status feedback.",
      highlights: [
        "Persisting state across views",
        "Lazy-loading panel content",
        "Animating open and close transitions",
      ],
      resources: ["Animation recipes", "Performance guide"],
    },
  ],
  openIds: ["introduction"],
  allowMultiple: true,
  search: "",
  status: "Select a section to explore its details.",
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

  const searchTerm = state.search.trim().toLowerCase();
  const filteredSections = state.sections.filter((section) => {
    if (!searchTerm) return true;
    const haystack = [
      section.title,
      section.summary,
      ...section.highlights,
      ...(section.resources || []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(searchTerm);
  });

  const accordionItems = filteredSections
    .map((section) => {
      const isOpen = state.openIds.includes(section.id);
      const highlightList = section.highlights
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join("");
      const resourceList = section.resources
        .map((item) => `<span class="chip">${escapeHtml(item)}</span>`)
        .join("");

      return `
        <div class="accordion-item ${isOpen ? "open" : ""}" data-id="${
        section.id
      }">
          <button type="button" class="accordion-header" data-action="toggle" data-id="${
            section.id
          }" aria-expanded="${isOpen}">
            <span class="indicator">${isOpen ? "−" : "+"}</span>
            <span class="title">${escapeHtml(section.title)}</span>
          </button>
          <div class="accordion-panel">
            <p class="summary">${escapeHtml(section.summary)}</p>
            <ul class="highlights">${highlightList}</ul>
            <div class="resources">${resourceList}</div>
          </div>
        </div>
      `;
    })
    .join("");

  app.innerHTML = `
    <div class="accordion-app">
      <header class="accordion-header">
        <h2>Structured Knowledge Base</h2>
        <p>Filter sections, control expansion behaviour, and discover content efficiently.</p>
      </header>

      <div class="toolbar">
        <div class="search-group">
          <label for="searchInput">Search topics</label>
          <input
            id="searchInput"
            type="search"
            placeholder="Filter by keyword..."
            value="${escapeHtml(state.search)}"
          >
        </div>
        <div class="options">
          <label class="switch">
            <input type="checkbox" id="multiToggle" ${
              state.allowMultiple ? "checked" : ""
            }>
            Allow multiple sections open
          </label>
          <div class="batch">
            <button type="button" data-action="expandAll" ${
              filteredSections.length === 0 ? "disabled" : ""
            }>Expand all</button>
            <button type="button" class="secondary" data-action="collapseAll" ${
              state.openIds.length === 0 ? "disabled" : ""
            }>Collapse all</button>
          </div>
        </div>
      </div>

      <section class="accordion">
        ${
          filteredSections.length > 0
            ? accordionItems
            : `<div class="empty">No sections match "${escapeHtml(
                state.search
              )}". Try a different keyword.</div>`
        }
      </section>

      <footer class="status-bar">
        <span>${escapeHtml(state.status)}</span>
        <span>${state.openIds.length} open / ${state.sections.length} total</span>
      </footer>
    </div>
  `;

  if (state.focus === "search") {
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
      const position = searchInput.value.length;
      searchInput.focus();
      searchInput.setSelectionRange(position, position);
    }
    state.focus = null;
  }
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

const formatStatus = (message) =>
  `${message} · ${new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })}`;

if (appEl) {
  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === "toggle" && id) {
      const isOpen = state.openIds.includes(id);
      let nextOpen;
      if (isOpen) {
        nextOpen = state.openIds.filter((item) => item !== id);
      } else if (state.allowMultiple) {
        nextOpen = [...state.openIds, id];
      } else {
        nextOpen = [id];
      }

      const section = state.sections.find((item) => item.id === id);
      const baseStatus = section
        ? `${isOpen ? "Closed" : "Opened"} "${section.title}"`
        : "Updated sections";

      updateState({
        openIds: nextOpen,
        status: formatStatus(baseStatus),
      });
      return;
    }

    if (action === "expandAll") {
      const ids = state.sections.map((section) => section.id);
      updateState({
        openIds: ids,
        status: formatStatus("Expanded all sections"),
      });
      return;
    }

    if (action === "collapseAll") {
      if (state.openIds.length === 0) return;
      updateState({
        openIds: [],
        status: formatStatus("Collapsed all sections"),
      });
    }
  });

  appEl.addEventListener("input", (event) => {
    if (event.target.matches("#searchInput")) {
      updateState({
        search: event.target.value,
        focus: "search",
      });
    }
  });

  appEl.addEventListener("change", (event) => {
    if (event.target.matches("#multiToggle")) {
      const allowMultiple = event.target.checked;
      const nextOpen = allowMultiple
        ? state.openIds
        : state.openIds.slice(-1);
      updateState({
        allowMultiple,
        openIds: nextOpen,
        status: formatStatus(
          allowMultiple
            ? "Switched to multiple sections mode"
            : "Switched to single section mode"
        ),
      });
    }
  });
}

// TODO 5: Initial render
render();
