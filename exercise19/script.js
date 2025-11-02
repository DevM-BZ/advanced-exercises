// Exercise 19: Data Table
// Complete the TODOs below

const dataset = [
  {
    id: "CX-2045",
    product: "Request Hub",
    owner: "Ava Johnson",
    segment: "Enterprise",
    status: "Active",
    mrr: 182500,
    nps: 47,
    churn: 3.1,
    releases: 12,
    lastUpdate: "2024-03-04",
    tags: ["support", "automation"],
  },
  {
    id: "PL-1183",
    product: "Pulse Analytics",
    owner: "Maya Patel",
    segment: "Growth",
    status: "Active",
    mrr: 96500,
    nps: 61,
    churn: 2.4,
    releases: 18,
    lastUpdate: "2024-03-01",
    tags: ["analytics", "dashboard"],
  },
  {
    id: "ON-3399",
    product: "Flow Onboarding",
    owner: "Theo Reeves",
    segment: "SMB",
    status: "At Risk",
    mrr: 42500,
    nps: 19,
    churn: 5.6,
    releases: 7,
    lastUpdate: "2024-02-26",
    tags: ["activation"],
  },
  {
    id: "CS-7712",
    product: "Success Signals",
    owner: "Liam Chen",
    segment: "Enterprise",
    status: "Active",
    mrr: 136000,
    nps: 53,
    churn: 3.9,
    releases: 15,
    lastUpdate: "2024-03-03",
    tags: ["success", "retention"],
  },
  {
    id: "AI-5540",
    product: "Assist AI",
    owner: "Nora Blake",
    segment: "Growth",
    status: "Scaling",
    mrr: 212000,
    nps: 72,
    churn: 1.4,
    releases: 20,
    lastUpdate: "2024-03-05",
    tags: ["ai", "assistant"],
  },
  {
    id: "CM-9042",
    product: "Campaign Studio",
    owner: "Zara Carter",
    segment: "SMB",
    status: "Active",
    mrr: 58500,
    nps: 41,
    churn: 4.2,
    releases: 9,
    lastUpdate: "2024-02-28",
    tags: ["marketing"],
  },
  {
    id: "HC-6610",
    product: "Health Check",
    owner: "Isla Grant",
    segment: "Enterprise",
    status: "Scaling",
    mrr: 156400,
    nps: 66,
    churn: 2.1,
    releases: 14,
    lastUpdate: "2024-02-29",
    tags: ["operations"],
  },
  {
    id: "MQ-2491",
    product: "Message Queue",
    owner: "Owen Diaz",
    segment: "Growth",
    status: "At Risk",
    mrr: 73400,
    nps: 28,
    churn: 6.3,
    releases: 6,
    lastUpdate: "2024-02-24",
    tags: ["infrastructure"],
  },
  {
    id: "PC-3812",
    product: "Predictive Coach",
    owner: "Eli Turner",
    segment: "Enterprise",
    status: "Active",
    mrr: 124800,
    nps: 58,
    churn: 2.9,
    releases: 11,
    lastUpdate: "2024-02-27",
    tags: ["ai", "retention"],
  },
  {
    id: "AP-7244",
    product: "API Gateway",
    owner: "Leo Fischer",
    segment: "Growth",
    status: "Active",
    mrr: 101600,
    nps: 49,
    churn: 3.5,
    releases: 13,
    lastUpdate: "2024-02-25",
    tags: ["platform"],
  },
  {
    id: "LC-5933",
    product: "Lifecycle Studio",
    owner: "Amelia Ross",
    segment: "SMB",
    status: "Scaling",
    mrr: 68400,
    nps: 64,
    churn: 1.9,
    releases: 16,
    lastUpdate: "2024-03-02",
    tags: ["automation", "marketing"],
  },
  {
    id: "CX-9181",
    product: "Inbox Insights",
    owner: "Caleb Rivera",
    segment: "SMB",
    status: "Active",
    mrr: 45800,
    nps: 44,
    churn: 4.8,
    releases: 8,
    lastUpdate: "2024-02-23",
    tags: ["support"],
  },
];

const columns = [
  { key: "product", label: "Product", sortable: true, width: "20%" },
  { key: "owner", label: "Owner", sortable: true, width: "15%" },
  { key: "segment", label: "Segment", sortable: true, width: "10%" },
  { key: "status", label: "Status", sortable: true, width: "10%" },
  { key: "mrr", label: "MRR", sortable: true, width: "10%", align: "right" },
  { key: "nps", label: "NPS", sortable: true, width: "8%", align: "right" },
  { key: "churn", label: "Churn %", sortable: true, width: "8%", align: "right" },
  { key: "releases", label: "Releases", sortable: true, width: "8%", align: "right" },
  { key: "lastUpdate", label: "Last Update", sortable: true, width: "11%" },
  { key: "tags", label: "Tags", sortable: false, width: "12%" },
];

const uniqueSegments = ["all", ...new Set(dataset.map((row) => row.segment))];
const uniqueStatuses = ["all", ...new Set(dataset.map((row) => row.status))];
const uniqueTags = Array.from(
  new Set(dataset.flatMap((row) => row.tags))
).sort();

// TODO 1: Define your state object
const state = {
  rows: dataset,
  sortKey: "product",
  sortDirection: "asc",
  search: "",
  segment: "all",
  status: "all",
  activeTags: [],
  density: "comfortable",
  visibleColumns: columns.reduce((acc, column) => {
    acc[column.key] = true;
    return acc;
  }, {}),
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

const applyFilters = () => {
  const keyword = state.search.trim().toLowerCase();
  return state.rows.filter((row) => {
    if (state.segment !== "all" && row.segment !== state.segment) return false;
    if (state.status !== "all" && row.status !== state.status) return false;
    if (
      state.activeTags.length > 0 &&
      !state.activeTags.every((tag) => row.tags.includes(tag))
    )
      return false;
    if (!keyword) return true;
    const haystack = `${row.product} ${row.owner} ${row.segment} ${row.status} ${row.tags.join(
      " "
    )}`.toLowerCase();
    return haystack.includes(keyword);
  });
};

const sortRows = (rows) => {
  const sorted = [...rows];
  sorted.sort((a, b) => {
    const key = state.sortKey;
    const direction = state.sortDirection === "asc" ? 1 : -1;
    const valueA = a[key];
    const valueB = b[key];
    if (typeof valueA === "number" && typeof valueB === "number") {
      return (valueA - valueB) * direction;
    }
    if (key === "lastUpdate") {
      return (
        (new Date(valueA).getTime() - new Date(valueB).getTime()) * direction
      );
    }
    return valueA.toString().localeCompare(valueB.toString()) * direction;
  });
  return sorted;
};

const formatCurrency = (value) =>
  `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

const formatPercent = (value) =>
  `${value.toFixed(1).replace(/\.0$/, "")}%`;

const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });

const summary = (rows) => {
  if (rows.length === 0) return { mrr: 0, nps: 0, churn: 0 };
  const mrr = rows.reduce((sum, row) => sum + row.mrr, 0);
  const nps = rows.reduce((sum, row) => sum + row.nps, 0) / rows.length;
  const churn = rows.reduce((sum, row) => sum + row.churn, 0) / rows.length;
  return {
    mrr,
    nps: Math.round(nps),
    churn: Math.round(churn * 10) / 10,
  };
};

const visibleColumnList = () =>
  columns.filter((column) => state.visibleColumns[column.key]);

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  const filtered = applyFilters();
  const sorted = sortRows(filtered);
  const stats = summary(sorted);
  const activeColumns = visibleColumnList();

  const headerRow = activeColumns
    .map((column) => {
      if (!column.sortable) {
        return `<th style="width:${column.width}" class="${column.align ?? ""}">${escapeHtml(
          column.label
        )}</th>`;
      }
      const indicator =
        state.sortKey === column.key
          ? state.sortDirection === "asc"
            ? "▲"
            : "▼"
          : "";
      return `
        <th style="width:${column.width}" class="${column.align ?? ""}">
          <button type="button" data-action="sort" data-key="${column.key}">
            ${escapeHtml(column.label)} <span>${indicator}</span>
          </button>
        </th>
      `;
    })
    .join("");

  const bodyRows = sorted
    .map((row) => {
      const cells = activeColumns
        .map((column) => {
          const value = row[column.key];
          let display = value;
          if (column.key === "mrr") display = formatCurrency(value);
          if (column.key === "nps") display = value;
          if (column.key === "churn") display = formatPercent(value);
          if (column.key === "lastUpdate") display = formatDate(value);
          if (column.key === "tags") {
            display = value
              .map((tag) => `<span class="chip">${escapeHtml(tag)}</span>`)
              .join("");
          }
          return `<td class="${column.align ?? ""}">${display}</td>`;
        })
        .join("");
      return `<tr><td class="row-id">${escapeHtml(row.id)}</td>${cells}</tr>`;
    })
    .join("");

  const columnControls = columns
    .map(
      (column) => `
        <label>
          <input
            type="checkbox"
            data-action="toggleColumn"
            data-key="${column.key}"
            ${state.visibleColumns[column.key] ? "checked" : ""}
          >
          ${escapeHtml(column.label)}
        </label>
      `
    )
    .join("");

  const tagFilters = uniqueTags
    .map((tag) => {
      const active = state.activeTags.includes(tag);
      return `
        <button
          type="button"
          class="tag ${active ? "active" : ""}"
          data-action="toggleTag"
          data-tag="${tag}"
        >
          #${escapeHtml(tag)}
        </button>
      `;
    })
    .join("");

  app.innerHTML = `
    <div class="datatable-app ${state.density}">
      <header class="toolbar">
        <div class="summary">
          <h1>Product Portfolio</h1>
          <div class="metrics">
            <span>${sorted.length} products</span>
            <span>Total MRR: <strong>${formatCurrency(stats.mrr)}</strong></span>
            <span>Avg NPS: <strong>${stats.nps}</strong></span>
            <span>Avg Churn: <strong>${formatPercent(stats.churn)}</strong></span>
          </div>
        </div>
        <div class="filters">
          <input
            type="search"
            id="searchInput"
            placeholder="Search products, owners, tags..."
            value="${escapeHtml(state.search)}"
          >
          <select id="segmentSelect">
            ${uniqueSegments
              .map(
                (segment) => `
                  <option value="${segment}" ${
                  state.segment === segment ? "selected" : ""
                }>
                    ${segment === "all" ? "All segments" : segment}
                  </option>
                `
              )
              .join("")}
          </select>
          <select id="statusSelect">
            ${uniqueStatuses
              .map(
                (status) => `
                  <option value="${status}" ${
                  state.status === status ? "selected" : ""
                }>
                    ${status === "all" ? "All statuses" : status}
                  </option>
                `
              )
              .join("")}
          </select>
          <div class="density">
            <button type="button" data-action="density" data-value="comfortable" ${
              state.density === "comfortable" ? "class='active'" : ""
            }>Comfortable</button>
            <button type="button" data-action="density" data-value="compact" ${
              state.density === "compact" ? "class='active'" : ""
            }>Compact</button>
          </div>
        </div>
      </header>

      <section class="tag-filters">
        ${tagFilters || `<span class="hint">No tags available.</span>`}
        ${
          state.activeTags.length > 0
            ? `<button type="button" class="clear-tags" data-action="clearTags">Clear tags</button>`
            : ""
        }
      </section>

      <section class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th class="row-id">ID</th>
              ${headerRow}
            </tr>
          </thead>
          <tbody>
            ${
              bodyRows ||
              `<tr><td colspan="${activeColumns.length + 1}" class="empty">No rows match the current filters.</td></tr>`
            }
          </tbody>
        </table>
      </section>

      <aside class="column-controls">
        <h3>Columns</h3>
        ${columnControls}
      </aside>
    </div>
  `;

  if (state.focusField === "searchInput") {
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
      searchInput.focus();
      searchInput.setSelectionRange(
        searchInput.value.length,
        searchInput.value.length
      );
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
  });

  appEl.addEventListener("change", (event) => {
    if (event.target.matches("#segmentSelect")) {
      updateState({ segment: event.target.value });
      return;
    }
    if (event.target.matches("#statusSelect")) {
      updateState({ status: event.target.value });
      return;
    }
    if (event.target.dataset.action === "toggleColumn") {
      const key = event.target.dataset.key;
      const visibleColumns = { ...state.visibleColumns, [key]: event.target.checked };
      if (Object.values(visibleColumns).some(Boolean)) {
        updateState({ visibleColumns });
      } else {
        event.target.checked = true;
      }
    }
  });

  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.action === "sort") {
      const key = button.dataset.key;
      if (!key) return;
      const direction =
        state.sortKey === key && state.sortDirection === "asc" ? "desc" : "asc";
      updateState({ sortKey: key, sortDirection: direction });
      return;
    }

    if (button.dataset.action === "density") {
      const value = button.dataset.value;
      if (!value || state.density === value) return;
      updateState({ density: value });
      return;
    }

    if (button.dataset.action === "toggleTag") {
      const tag = button.dataset.tag;
      if (!tag) return;
      const activeTags = state.activeTags.includes(tag)
        ? state.activeTags.filter((item) => item !== tag)
        : [...state.activeTags, tag];
      updateState({ activeTags });
      return;
    }

    if (button.dataset.action === "clearTags") {
      updateState({ activeTags: [] });
    }
  });
}

// TODO 5: Initial render
render();
