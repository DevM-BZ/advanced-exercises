// Exercise 18: Kanban Board
// Complete the TODOs below

const initialColumns = [
  {
    id: "ideas",
    title: "Ideas",
    accent: "#8e7dbe",
    tasks: [
      {
        id: "task-discovery",
        title: "Customer discovery sprint",
        summary: "Baseline expectations for the onboarding revamp initiative.",
        assignee: "Ava",
        tags: ["research", "onboarding"],
        estimate: 3,
        due: "Mar 12",
      },
      {
        id: "task-billing",
        title: "Billing insights deep-dive",
        summary: "Audit drop-off points across the payments journey.",
        assignee: "Noah",
        tags: ["analytics"],
        estimate: 5,
        due: "Mar 18",
      },
    ],
  },
  {
    id: "planning",
    title: "Planning",
    accent: "#6db3c7",
    tasks: [
      {
        id: "task-roadmap",
        title: "Roadmap alignment",
        summary: "Sync with GTM partners on the quarterly launch plan.",
        assignee: "Maya",
        tags: ["strategy"],
        estimate: 2,
        due: "Mar 10",
      },
      {
        id: "task-metrics",
        title: "North-star metrics workshop",
        summary: "Define activation inputs for the new lifecycle.",
        assignee: "Theo",
        tags: ["workshop"],
        estimate: 1,
        due: "Mar 9",
      },
    ],
  },
  {
    id: "in-progress",
    title: "In Progress",
    accent: "#f3a683",
    tasks: [
      {
        id: "task-dashboards",
        title: "Lifecycle dashboard refresh",
        summary: "Ship cohort visuals with segmentation toggles.",
        assignee: "Priya",
        tags: ["analytics", "frontend"],
        estimate: 4,
        due: "Mar 8",
      },
      {
        id: "task-playbooks",
        title: "Success playbook pilot",
        summary: "Enable CSM team with updated templates and scripts.",
        assignee: "Liam",
        tags: ["enablement"],
        estimate: 2,
        due: "Mar 11",
      },
    ],
  },
  {
    id: "review",
    title: "Review",
    accent: "#f7d794",
    tasks: [
      {
        id: "task-beta",
        title: "Beta release QA",
        summary: "Validate analytics events and responsive behaviour.",
        assignee: "Nora",
        tags: ["quality"],
        estimate: 1,
        due: "Mar 6",
      },
    ],
  },
  {
    id: "done",
    title: "Ready to Launch",
    accent: "#63cdda",
    tasks: [
      {
        id: "task-retro",
        title: "Retention retro notes",
        summary: "Document findings and highlight next bets.",
        assignee: "Ava",
        tags: ["retro"],
        estimate: 1,
        due: "Feb 28",
      },
    ],
  },
];

const idFromTitle = (title) =>
  `task-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Math.random()
    .toString(16)
    .slice(2, 6)}`;

// TODO 1: Define your state object
const state = {
  columns: initialColumns,
  search: "",
  focusField: null,
  dragging: null,
  dropTarget: null,
  composer: {
    columnId: null,
    title: "",
    assignee: "",
    summary: "",
    tags: "",
    estimate: 1,
  },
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

const filteredColumns = () => {
  const keyword = state.search.trim().toLowerCase();
  if (!keyword) return state.columns;
  return state.columns.map((column) => ({
    ...column,
    tasks: column.tasks.filter((task) => {
      const haystack = `${task.title} ${task.summary} ${task.assignee} ${task.tags.join(
        " "
      )}`.toLowerCase();
      return haystack.includes(keyword);
    }),
  }));
};

const produceDropClasses = (columnId, index) => {
  if (!state.dropTarget) return "";
  if (state.dropTarget.columnId !== columnId) return "";
  return state.dropTarget.index === index ? " drop-before" : "";
};

const locateTask = (taskId) => {
  for (const column of state.columns) {
    const index = column.tasks.findIndex((task) => task.id === taskId);
    if (index !== -1) {
      return { columnId: column.id, index };
    }
  }
  return null;
};

const moveTask = (taskId, targetColumnId, targetIndex) => {
  const origin = locateTask(taskId);
  if (!origin) return state.columns;
  const sourceColumnIndex = state.columns.findIndex(
    (col) => col.id === origin.columnId
  );
  const targetColumnIndex = state.columns.findIndex(
    (col) => col.id === targetColumnId
  );
  if (targetColumnIndex === -1 || sourceColumnIndex === -1) {
    return state.columns;
  }
  if (
    origin.columnId === targetColumnId &&
    (targetIndex === origin.index || targetIndex === origin.index + 1)
  ) {
    return state.columns;
  }
  const columns = state.columns.map((column) => ({
    ...column,
    tasks: column.tasks.slice(),
  }));
  const [task] = columns[sourceColumnIndex].tasks.splice(origin.index, 1);
  const constrainedIndex = Math.min(
    Math.max(targetIndex, 0),
    columns[targetColumnIndex].tasks.length
  );
  columns[targetColumnIndex].tasks.splice(constrainedIndex, 0, task);
  return columns;
};

const metrics = () => {
  const total = state.columns.reduce(
    (count, column) => count + column.tasks.length,
    0
  );
  const inProgress =
    state.columns.find((col) => col.id === "in-progress")?.tasks.length ?? 0;
  const done = state.columns.find((col) => col.id === "done")?.tasks.length ?? 0;
  return { total, inProgress, done };
};

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  const { total, inProgress, done } = metrics();
  const columns = filteredColumns();

  const board = columns
    .map((column) => {
      const composerActive = state.composer.columnId === column.id;
      const tasksMarkup = column.tasks
        .map((task, index) => {
          const dropClass = produceDropClasses(column.id, index);
          return `
            <article
              class="card${dropClass}"
              data-task-id="${task.id}"
              data-column-id="${column.id}"
              draggable="true"
            >
              <header>
                <h4>${escapeHtml(task.title)}</h4>
                <span class="chip">${escapeHtml(task.assignee)}</span>
              </header>
              <p>${escapeHtml(task.summary)}</p>
              <footer>
                <span>${task.tags.map((tag) => `#${escapeHtml(tag)}`).join(" · ")}</span>
                <span>Est. ${task.estimate}d · Due ${escapeHtml(task.due)}</span>
              </footer>
            </article>
          `;
        })
        .join("");

      const trailingIndicator =
        state.dropTarget &&
        state.dropTarget.columnId === column.id &&
        state.dropTarget.index === column.tasks.length
          ? `<div class="drop-trailing"></div>`
          : "";

      const composerForm = composerActive
        ? `
            <form class="composer" data-column="${column.id}">
              <input
                type="text"
                name="title"
                placeholder="Task title"
                value="${escapeHtml(state.composer.title)}"
                data-action="composerInput"
              >
              <input
                type="text"
                name="assignee"
                placeholder="Assignee"
                value="${escapeHtml(state.composer.assignee)}"
                data-action="composerInput"
              >
              <textarea
                name="summary"
                rows="2"
                placeholder="Summary"
                data-action="composerInput"
              >${escapeHtml(state.composer.summary)}</textarea>
              <input
                type="text"
                name="tags"
                placeholder="Tags (comma separated)"
                value="${escapeHtml(state.composer.tags)}"
                data-action="composerInput"
              >
              <label>
                Estimate
                <input
                  type="number"
                  min="1"
                  max="14"
                  name="estimate"
                  value="${state.composer.estimate}"
                  data-action="composerInput"
                >
              </label>
              <div class="composer-actions">
                <button type="submit">Add</button>
                <button type="button" data-action="closeComposer">Cancel</button>
              </div>
            </form>
          `
        : `<button class="add-task" data-action="openComposer" data-column="${column.id}">Add task</button>`;

      return `
        <section class="column" data-column-id="${column.id}">
          <header style="--accent:${column.accent}">
            <h3>${escapeHtml(column.title)}</h3>
            <span>${column.tasks.length}</span>
          </header>
          <div class="column-body">
            ${tasksMarkup || `<div class="empty">No tasks yet.</div>`}
            ${trailingIndicator}
          </div>
          ${composerForm}
        </section>
      `;
    })
    .join("");

  app.innerHTML = `
    <div class="kanban-app">
      <header class="app-header">
        <div>
          <h1>Product Ops Board</h1>
          <p>Track experiments from concept to launch. Drag cards to reprioritize.</p>
        </div>
        <div class="metrics">
          <span>Total: <strong>${total}</strong></span>
          <span>Active: <strong>${inProgress}</strong></span>
          <span>Shipped: <strong>${done}</strong></span>
        </div>
        <div class="search">
          <input
            type="search"
            id="searchInput"
            placeholder="Search tasks, tags, teammates..."
            value="${escapeHtml(state.search)}"
          >
        </div>
      </header>

      <main class="board">
        ${board}
      </main>
    </div>
  `;

  if (state.focusField === "searchInput") {
    const input = document.getElementById("searchInput");
    if (input) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
    state.focusField = null;
  }
  if (state.focusField === "composerTitle") {
    const composerInput = app.querySelector(
      `.composer input[name="title"]`
    );
    if (composerInput) {
      composerInput.focus();
      composerInput.select();
    }
    state.focusField = null;
  }
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

if (appEl) {
  appEl.addEventListener("input", (event) => {
    if (event.target.matches("#searchInput")) {
      updateState({ search: event.target.value, focusField: "searchInput" });
    }
    if (event.target.dataset.action === "composerInput") {
      const form = event.target.closest("form");
      if (!form) return;
      const columnId = form.dataset.column;
      const formData = new FormData(form);
      const updated = {
        columnId,
        title: formData.get("title") ?? "",
        assignee: formData.get("assignee") ?? "",
        summary: formData.get("summary") ?? "",
        tags: formData.get("tags") ?? "",
        estimate: parseInt(formData.get("estimate"), 10) || 1,
      };
      updateState({ composer: updated });
    }
  });

  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const action = button.dataset.action;

    if (action === "openComposer") {
      const columnId = button.dataset.column;
      updateState({
        composer: {
          columnId,
          title: "",
          assignee: "",
          summary: "",
          tags: "",
          estimate: 1,
        },
        focusField: "composerTitle",
      });
      return;
    }

    if (action === "closeComposer") {
      updateState({
        composer: {
          columnId: null,
          title: "",
          assignee: "",
          summary: "",
          tags: "",
          estimate: 1,
        },
      });
      return;
    }
  });

  appEl.addEventListener("submit", (event) => {
    if (event.target.matches(".composer")) {
      event.preventDefault();
      const columnId = event.target.dataset.column;
      const formData = new FormData(event.target);
      const title = (formData.get("title") || "").trim();
      const assignee = (formData.get("assignee") || "").trim() || "Unassigned";
      const summary = (formData.get("summary") || "").trim();
      const tags = (formData.get("tags") || "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);
      const estimate = parseInt(formData.get("estimate"), 10) || 1;
      if (!title) return;
      const nextColumns = state.columns.map((column) => {
        if (column.id !== columnId) return column;
        const newTask = {
          id: idFromTitle(title),
          title,
          summary,
          assignee,
          tags,
          estimate,
          due: "TBD",
        };
        return { ...column, tasks: [...column.tasks, newTask] };
      });
      updateState({
        columns: nextColumns,
        composer: {
          columnId: null,
          title: "",
          assignee: "",
          summary: "",
          tags: "",
          estimate: 1,
        },
      });
    }
  });

  appEl.addEventListener("dragstart", (event) => {
    const card = event.target.closest(".card[data-task-id]");
    if (!card) return;
    const taskId = card.dataset.taskId;
    const columnId = card.dataset.columnId;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", taskId);
    updateState({
      dragging: { taskId, columnId },
      dropTarget: null,
    });
  });

  appEl.addEventListener("dragover", (event) => {
    const columnEl = event.target.closest(".column");
    if (!columnEl) return;
    event.preventDefault();
    const columnId = columnEl.dataset.columnId;
    const cards = Array.from(columnEl.querySelectorAll(".card[data-task-id]"));
    const taskEl = event.target.closest(".card[data-task-id]");
    if (!taskEl) {
      updateState({
        dropTarget: { columnId, index: cards.length },
      });
      return;
    }
    const rect = taskEl.getBoundingClientRect();
    const before = event.clientY < rect.top + rect.height / 2;
    const index = cards.findIndex(
      (card) => card.dataset.taskId === taskEl.dataset.taskId
    );
    if (index === -1) return;
    const targetIndex = before ? index : index + 1;
    if (
      !state.dropTarget ||
      state.dropTarget.columnId !== columnId ||
      state.dropTarget.index !== targetIndex
    ) {
      updateState({
        dropTarget: { columnId, index: targetIndex },
      });
    }
  });

  appEl.addEventListener("dragleave", (event) => {
    const columnEl = event.target.closest(".column");
    if (!columnEl) {
      if (state.dropTarget) {
        updateState({ dropTarget: null });
      }
    }
  });

  appEl.addEventListener("drop", (event) => {
    const columnEl = event.target.closest(".column");
    if (!columnEl) return;
    event.preventDefault();
    const taskId =
      event.dataTransfer.getData("text/plain") || state.dragging?.taskId;
    if (!taskId || !state.dropTarget) return;
    const nextColumns = moveTask(
      taskId,
      state.dropTarget.columnId,
      state.dropTarget.index
    );
    updateState({
      columns: nextColumns,
      dragging: null,
      dropTarget: null,
    });
  });

  appEl.addEventListener("dragend", () => {
    updateState({
      dragging: null,
      dropTarget: null,
    });
  });
}

// TODO 5: Initial render
render();
