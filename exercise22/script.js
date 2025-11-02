// Exercise 22: Tree View
// Complete the TODOs below

const roadmap = [
  {
    id: "discover",
    label: "Discover",
    description: "Validate the problem space and customer outcomes.",
    tags: ["research"],
    children: [
      {
        id: "discover-interviews",
        label: "Interview program",
        description: "Recurring sessions with target personas.",
        tags: ["research"],
        status: "Active",
      },
      {
        id: "discover-surveys",
        label: "Quantitative survey",
        description: "Pulse survey to benchmark satisfaction drivers.",
        tags: ["insights"],
        status: "Planned",
      },
      {
        id: "discover-market",
        label: "Market scan",
        description: "Compare alternative solutions and adoption trends.",
        tags: ["strategy"],
        status: "Active",
      },
    ],
  },
  {
    id: "define",
    label: "Define",
    description: "Translate learnings into clear product bets.",
    tags: ["strategy"],
    children: [
      {
        id: "define-journey",
        label: "Journey mapping",
        description: "Visualize friction points along onboarding.",
        tags: ["alignment"],
        status: "Active",
      },
      {
        id: "define-northstar",
        label: "North-star metrics",
        description: "Model activation drivers and health signals.",
        tags: ["metrics"],
        status: "Upcoming",
      },
    ],
  },
  {
    id: "deliver",
    label: "Deliver",
    description: "Run experiments and deliver customer value.",
    tags: ["delivery"],
    children: [
      {
        id: "deliver-beta",
        label: "Beta cohort",
        description: "Private preview with activation specialists.",
        tags: ["beta"],
        status: "Active",
      },
      {
        id: "deliver-guides",
        label: "Guided onboarding",
        description: "In-product walkthroughs for new accounts.",
        tags: ["activation"],
        status: "Planned",
      },
      {
        id: "deliver-lifecycle",
        label: "Lifecycle experiments",
        description: "Measure retention impact across channels.",
        tags: ["growth"],
        status: "Upcoming",
      },
    ],
  },
  {
    id: "scale",
    label: "Scale",
    description: "Systematise learnings for broader rollout.",
    tags: ["enablement"],
    children: [
      {
        id: "scale-playbooks",
        label: "Success playbooks",
        description: "Codify adoption best practices by segment.",
        tags: ["enablement"],
        status: "Planned",
      },
      {
        id: "scale-analytics",
        label: "Analytics instrumentation",
        description: "Ensure visibility into activation funnel.",
        tags: ["analytics"],
        status: "Active",
      },
    ],
  },
];

const nodeMap = new Map();
const flattenNodes = (nodes) => {
  nodes.forEach((node) => {
    nodeMap.set(node.id, node);
    if (node.children) flattenNodes(node.children);
  });
};
flattenNodes(roadmap);

// TODO 1: Define your state object
const state = {
  nodes: roadmap,
  expanded: new Set(["discover", "define", "deliver", "scale"]),
  selected: new Set(),
  search: "",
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

const matchesSearch = (node, term) => {
  if (!term) return { visible: true, highlight: false };
  const selfMatches =
    node.label.toLowerCase().includes(term) ||
    (node.description || "").toLowerCase().includes(term);
  if (node.children && node.children.length > 0) {
    const childMatches = node.children.some(
      (child) => matchesSearch(child, term).visible
    );
    return { visible: selfMatches || childMatches, highlight: selfMatches };
  }
  return { visible: selfMatches, highlight: selfMatches };
};

const toggleSelection = (id, includeDescendants) => {
  const nextSelected = new Set(state.selected);
  const toggle = (node) => {
    if (nextSelected.has(node.id)) nextSelected.delete(node.id);
    else nextSelected.add(node.id);
    if (includeDescendants && node.children) {
      node.children.forEach(toggle);
    }
  };
  const node = nodeMap.get(id);
  if (node) toggle(node);
  return nextSelected;
};

const expandAll = () => {
  const expanded = new Set();
  nodeMap.forEach((node) => {
    if (node.children && node.children.length > 0) expanded.add(node.id);
  });
  return expanded;
};

const collapseAll = () => new Set();

const renderNode = (node, depth, term) => {
  const { visible, highlight } = matchesSearch(node, term);
  if (!visible) return "";
  const expanded = state.expanded.has(node.id);
  const hasChildren = !!(node.children && node.children.length > 0);
  const indent = `style="--depth:${depth}"`;
  const selected = state.selected.has(node.id);
  const labelClass = [highlight ? "highlight" : "", selected ? "selected" : ""]
    .filter(Boolean)
    .join(" ");

  const childrenMarkup =
    hasChildren && expanded
      ? `<div class="children">
          ${node.children
            .map((child) => renderNode(child, depth + 1, term))
            .join("")}
        </div>`
      : "";

  const tags =
    node.tags && node.tags.length > 0
      ? `<div class="tags">${node.tags
          .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
          .join("")}</div>`
      : "";

  const status =
    node.status !== undefined
      ? `<span class="status ${node.status.toLowerCase()}">${node.status}</span>`
      : "";

  return `
    <div class="node" ${indent}>
      <div class="row">
        <button
          type="button"
          class="toggle ${hasChildren ? "" : "empty"}"
          data-action="toggle"
          data-id="${node.id}"
        >
          ${hasChildren ? (expanded ? "−" : "+") : ""}
        </button>
        <label class="${labelClass}">
          <input
            type="checkbox"
            data-action="select"
            data-id="${node.id}"
            ${selected ? "checked" : ""}
          >
          <span class="title">${escapeHtml(node.label)}</span>
        </label>
        ${status}
      </div>
      <div class="meta">
        ${node.description ? `<p>${escapeHtml(node.description)}</p>` : ""}
        ${tags}
      </div>
      ${childrenMarkup}
    </div>
  `;
};

const selectedLeaves = () =>
  Array.from(state.selected)
    .map((id) => nodeMap.get(id))
    .filter((node) => node && (!node.children || node.children.length === 0));

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  const term = state.search.trim().toLowerCase();
  const tree = state.nodes.map((node) => renderNode(node, 0, term)).join("");
  const selected = selectedLeaves();

  const selectedMarkup =
    selected.length > 0
      ? selected
          .map(
            (node) => `
            <li>
              <strong>${escapeHtml(node.label)}</strong>
              <span>${node.status ?? "Not set"}</span>
              <button type="button" data-action="focus" data-id="${node.id}">
                Locate
              </button>
            </li>
          `
          )
          .join("")
      : `<li class="empty">No leaf nodes selected.</li>`;

  app.innerHTML = `
    <div class="tree-app">
      <header class="toolbar">
        <div class="primary">
          <h1>Journey roadmap</h1>
          <p>Expand initiatives, select focus areas, and keep strategy aligned.</p>
        </div>
        <div class="controls">
          <input
            type="search"
            id="searchInput"
            placeholder="Filter roadmap..."
            value="${state.search}"
          >
          <button type="button" data-action="expandAll">Expand all</button>
          <button type="button" data-action="collapseAll">Collapse all</button>
          <button type="button" data-action="clearSelection">Clear selection (${state.selected.size})</button>
        </div>
      </header>

      <section class="tree">${tree}</section>

      <aside class="sidebar">
        <h2>Selected strategies</h2>
        <ul>${selectedMarkup}</ul>
      </aside>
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

    if (action === "toggle") {
      const id = button.dataset.id;
      if (!id) return;
      const expanded = new Set(state.expanded);
      if (expanded.has(id)) expanded.delete(id);
      else expanded.add(id);
      updateState({ expanded });
      return;
    }

    if (action === "expandAll") {
      updateState({ expanded: expandAll() });
      return;
    }

    if (action === "collapseAll") {
      updateState({ expanded: collapseAll() });
      return;
    }

    if (action === "clearSelection") {
      updateState({ selected: new Set() });
      return;
    }

    if (action === "focus") {
      const id = button.dataset.id;
      if (!id) return;
      const node = nodeMap.get(id);
      if (!node) return;
      const expanded = new Set(state.expanded);
      let current = node;
      while (current) {
        expanded.add(current.id);
        current = Array.from(nodeMap.values()).find((parent) =>
          parent.children?.some((child) => child.id === current.id)
        );
      }
      updateState({ expanded });
      const target = appEl.querySelector(`input[data-id="${id}"]`);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  appEl.addEventListener("change", (event) => {
    if (event.target.matches("input[type='checkbox'][data-action='select']")) {
      const id = event.target.dataset.id;
      if (!id) return;
      const includeChildren = event.shiftKey;
      const selected = toggleSelection(id, includeChildren);
      updateState({ selected });
      return;
    }

    if (event.target.matches("#searchInput")) {
      updateState({ search: event.target.value });
    }
  });

  appEl.addEventListener("input", (event) => {
    if (event.target.matches("#searchInput")) {
      updateState({ search: event.target.value });
    }
  });
}

// TODO 5: Initial render
render();
