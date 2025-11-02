// Exercise 10: Pagination System
// Complete the TODOs below

// TODO 1: Define your state object
const state = {
  dataset: (() => {
    const projects = [
      { name: "Onboarding Flow", category: "Product", owner: "Ava Moore", status: "In Progress" },
      { name: "Growth Experiments", category: "Growth", owner: "Liam Patel", status: "Planned" },
      { name: "Content Calendar", category: "Marketing", owner: "Nora Chen", status: "In Progress" },
      { name: "Design System Refresh", category: "Design", owner: "Ethan Ross", status: "Completed" },
      { name: "Sales Enablement", category: "Sales", owner: "Isla Grant", status: "Delayed" },
      { name: "Support Automation", category: "Operations", owner: "Owen Diaz", status: "In Progress" },
      { name: "Mobile Beta", category: "Product", owner: "Maya Johnson", status: "Planned" },
      { name: "Accessibility Audit", category: "Design", owner: "Leo Fischer", status: "In Progress" },
      { name: "Lifecycle Emails", category: "Marketing", owner: "Zara Reed", status: "Completed" },
      { name: "Churn Analysis", category: "Growth", owner: "Eli Turner", status: "In Progress" },
      { name: "Infrastructure Upgrade", category: "Operations", owner: "Amelia Blake", status: "Delayed" },
      { name: "Pricing Research", category: "Growth", owner: "Noah Clarke", status: "Planned" },
      { name: "Brand Campaign", category: "Marketing", owner: "Emma Flores", status: "In Progress" },
      { name: "Partner Enablement", category: "Sales", owner: "Caleb Rivera", status: "Completed" },
      { name: "QA Automation", category: "Product", owner: "Sophia Barrett", status: "In Progress" },
      { name: "Security Review", category: "Operations", owner: "Mila Kramer", status: "Completed" },
      { name: "Web Performance", category: "Product", owner: "Jacob Flynn", status: "In Progress" },
      { name: "Community Launch", category: "Marketing", owner: "Lily Cooper", status: "Planned" },
      { name: "Hiring Funnel", category: "Operations", owner: "Lucas Bennett", status: "Delayed" },
      { name: "CX Playbook", category: "Support", owner: "Aiden Brooks", status: "In Progress" },
      { name: "Revenue Dashboard", category: "Growth", owner: "Harper Silva", status: "Completed" },
      { name: "Feature Adoption", category: "Product", owner: "Ella Watson", status: "In Progress" },
      { name: "Localization", category: "Operations", owner: "Mason Hill", status: "Planned" },
      { name: "Upsell Journey", category: "Sales", owner: "Scarlett Ward", status: "In Progress" },
      { name: "Feedback Program", category: "Support", owner: "Henry West", status: "Completed" },
      { name: "Referral Program", category: "Growth", owner: "Olivia King", status: "Planned" },
      { name: "Data Warehouse", category: "Operations", owner: "William Gray", status: "In Progress" },
      { name: "SEO Sprint", category: "Marketing", owner: "Chloe Adams", status: "In Progress" },
      { name: "NPS Improvements", category: "Support", owner: "James Cole", status: "Delayed" },
      { name: "Executive Briefing", category: "Sales", owner: "Grace Stone", status: "Completed" },
      { name: "AI Assistant", category: "Product", owner: "Benjamin Hayes", status: "Planned" },
      { name: "Agency Handoff", category: "Design", owner: "Layla Greene", status: "In Progress" },
      { name: "Incident Response", category: "Operations", owner: "Daniel Price", status: "Completed" },
      { name: "Quarterly Forecast", category: "Growth", owner: "Victoria Lane", status: "In Progress" },
      { name: "In-app Surveys", category: "Product", owner: "Samuel Boyd", status: "Planned" },
      { name: "Loyalty Program", category: "Marketing", owner: "Penelope Ford", status: "Delayed" },
      { name: "Contract Review", category: "Sales", owner: "Wyatt Ellis", status: "Completed" },
      { name: "Knowledge Base", category: "Support", owner: "Evelyn Reed", status: "In Progress" },
      { name: "Release Train", category: "Product", owner: "Logan Watts", status: "In Progress" },
      { name: "Compliance Audit", category: "Operations", owner: "Madison Ruiz", status: "Planned" },
      { name: "Campaign Analytics", category: "Marketing", owner: "Josephine Ortiz", status: "Completed" },
    ];

    return projects.map((project, index) => {
      const progress = 25 + (index * 11) % 75;
      const month = ((index * 3) % 12) + 1;
      const day = ((index * 5) % 25) + 1;
      return {
        ...project,
        id: `PRJ-${(index + 1).toString().padStart(3, "0")}`,
        progress,
        due: `2024-${month.toString().padStart(2, "0")}-${day
          .toString()
          .padStart(2, "0")}`,
      };
    });
  })(),
  page: 1,
  pageSize: 8,
  search: "",
  statusFilter: "all",
  sortKey: "name",
  sortDirection: "asc",
  focus: null,
};

const filterData = () =>
  state.dataset.filter((item) => {
    const matchesStatus =
      state.statusFilter === "all" || item.status === state.statusFilter;
    const keyword = state.search.trim().toLowerCase();
    if (!matchesStatus) return false;
    if (!keyword) return true;
    const haystack = `${item.name} ${item.category} ${item.owner} ${item.status}`.toLowerCase();
    return haystack.includes(keyword);
  });

const sortData = (collection) => {
  const compare = (a, b, key) => {
    if (key === "progress") return a.progress - b.progress;
    if (key === "due")
      return new Date(a.due).getTime() - new Date(b.due).getTime();
    return a[key].localeCompare(b[key]);
  };

  return [...collection].sort((a, b) => {
    const result = compare(a, b, state.sortKey);
    return state.sortDirection === "asc" ? result : -result;
  });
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

  const filtered = filterData();
  const sorted = sortData(filtered);

  const totalPages = Math.max(1, Math.ceil(sorted.length / state.pageSize));
  if (state.page > totalPages) {
    state.page = totalPages;
  }
  if (state.page < 1) {
    state.page = 1;
  }

  const startIndex = (state.page - 1) * state.pageSize;
  const pageItems = sorted.slice(startIndex, startIndex + state.pageSize);
  const startDisplay = sorted.length === 0 ? 0 : startIndex + 1;
  const endDisplay = startIndex + pageItems.length;

  const pageNumbers = (() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = new Set([1, totalPages, state.page]);
    if (state.page > 2) pages.add(state.page - 1);
    if (state.page < totalPages - 1) pages.add(state.page + 1);
    pages.add(2);
    pages.add(totalPages - 1);
    return Array.from(pages)
      .filter((page) => page >= 1 && page <= totalPages)
      .sort((a, b) => a - b);
  })();

  const paginationButtons = pageNumbers
    .map((pageNumber, index, arr) => {
      const previous = arr[index - 1];
      const gap = previous ? pageNumber - previous : 0;
      const ellipsis = gap > 1 ? `<span class="ellipsis">…</span>` : "";
      return `
        ${ellipsis}
        <button
          type="button"
          class="page-btn ${pageNumber === state.page ? "active" : ""}"
          data-action="goto"
          data-page="${pageNumber}"
        >${pageNumber}</button>
      `;
    })
    .join("");

  const rows = pageItems
    .map(
      (item) => `
        <tr>
          <td>
            <div class="name">
              <span class="identifier">${item.id}</span>
              <div>
                <strong>${escapeHtml(item.name)}</strong>
                <span class="meta">${escapeHtml(item.category)}</span>
              </div>
            </div>
          </td>
          <td>${escapeHtml(item.owner)}</td>
          <td>
            <span class="status badge ${item.status
              .toLowerCase()
              .replace(/\s+/g, "-")}">${escapeHtml(item.status)}</span>
          </td>
          <td>
            <div class="progress">
              <span>${item.progress}%</span>
              <div class="bar">
                <div class="fill" style="width: ${item.progress}%;"></div>
              </div>
            </div>
          </td>
          <td>${item.due}</td>
        </tr>
      `
    )
    .join("");

  app.innerHTML = `
    <div class="pagination-app">
      <header class="app-header">
        <h2>Project Portfolio</h2>
        <p>Browse initiatives with search, filtering, and smart pagination controls.</p>
      </header>

      <section class="controls">
        <div class="search-control">
          <label for="searchInput">Search</label>
          <input
            id="searchInput"
            type="search"
            placeholder="Search by name, owner, or category"
            value="${escapeHtml(state.search)}"
          >
        </div>
        <div class="select-group">
          <label for="statusFilter">Status</label>
          <select id="statusFilter">
            <option value="all" ${
              state.statusFilter === "all" ? "selected" : ""
            }>All statuses</option>
            <option value="Planned" ${
              state.statusFilter === "Planned" ? "selected" : ""
            }>Planned</option>
            <option value="In Progress" ${
              state.statusFilter === "In Progress" ? "selected" : ""
            }>In Progress</option>
            <option value="Completed" ${
              state.statusFilter === "Completed" ? "selected" : ""
            }>Completed</option>
            <option value="Delayed" ${
              state.statusFilter === "Delayed" ? "selected" : ""
            }>Delayed</option>
          </select>
        </div>
        <div class="select-group">
          <label for="pageSizeSelect">Page size</label>
          <select id="pageSizeSelect">
            ${[5, 8, 12, 16]
              .map(
                (size) => `
              <option value="${size}" ${
                state.pageSize === size ? "selected" : ""
              }>${size} per page</option>
            `
              )
              .join("")}
          </select>
        </div>
      </section>

      <section class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>
                <button type="button" data-action="sort" data-key="name">
                  Name ${state.sortKey === "name" ? (state.sortDirection === "asc" ? "▲" : "▼") : ""}
                </button>
              </th>
              <th>
                <button type="button" data-action="sort" data-key="owner">
                  Owner ${state.sortKey === "owner" ? (state.sortDirection === "asc" ? "▲" : "▼") : ""}
                </button>
              </th>
              <th>Status</th>
              <th>
                <button type="button" data-action="sort" data-key="progress">
                  Progress ${state.sortKey === "progress" ? (state.sortDirection === "asc" ? "▲" : "▼") : ""}
                </button>
              </th>
              <th>
                <button type="button" data-action="sort" data-key="due">
                  Due ${state.sortKey === "due" ? (state.sortDirection === "asc" ? "▲" : "▼") : ""}
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            ${
              rows ||
              `<tr><td colspan="5" class="empty">No projects match the current filters.</td></tr>`
            }
          </tbody>
        </table>
      </section>

      <footer class="pagination-footer">
        <div class="results">
          Showing <strong>${startDisplay}</strong>–<strong>${endDisplay}</strong> of <strong>${sorted.length}</strong> projects
        </div>
        <div class="pagination-controls">
          <button type="button" data-action="first" ${
            state.page === 1 ? "disabled" : ""
          }>First</button>
          <button type="button" data-action="prev" ${
            state.page === 1 ? "disabled" : ""
          }>Prev</button>
          <div class="pages">${paginationButtons}</div>
          <button type="button" data-action="next" ${
            state.page === totalPages ? "disabled" : ""
          }>Next</button>
          <button type="button" data-action="last" ${
            state.page === totalPages ? "disabled" : ""
          }>Last</button>
        </div>
      </footer>
    </div>
  `;

  if (state.focus === "search") {
    const input = document.getElementById("searchInput");
    if (input) {
      const caret = input.value.length;
      input.focus();
      input.setSelectionRange(caret, caret);
    }
    state.focus = null;
  }
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

if (appEl) {
  appEl.addEventListener("input", (event) => {
    if (event.target.matches("#searchInput")) {
      updateState({
        search: event.target.value,
        page: 1,
        focus: "search",
      });
    }
  });

  appEl.addEventListener("change", (event) => {
    if (event.target.matches("#statusFilter")) {
      updateState({
        statusFilter: event.target.value,
        page: 1,
      });
    } else if (event.target.matches("#pageSizeSelect")) {
      const nextSize = parseInt(event.target.value, 10);
      if (Number.isFinite(nextSize) && nextSize > 0) {
        updateState({
          pageSize: nextSize,
          page: 1,
        });
      }
    }
  });

  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const action = button.dataset.action;

    if (action === "sort") {
      const key = button.dataset.key;
      if (!key) return;
      const direction =
        state.sortKey === key && state.sortDirection === "asc" ? "desc" : "asc";
      updateState({
        sortKey: key,
        sortDirection: direction,
        page: 1,
      });
      return;
    }

    if (action === "goto") {
      const page = parseInt(button.dataset.page, 10);
      if (!Number.isFinite(page)) return;
      updateState({ page });
      return;
    }

    if (action === "first") {
      if (state.page === 1) return;
      updateState({ page: 1 });
      return;
    }

    if (action === "prev") {
      if (state.page === 1) return;
      updateState({ page: state.page - 1 });
      return;
    }

    if (action === "next") {
      const totalPages = Math.max(
        1,
        Math.ceil(filterData().length / state.pageSize)
      );
      if (state.page >= totalPages) return;
      updateState({ page: state.page + 1 });
      return;
    }

    if (action === "last") {
      const totalPages = Math.max(
        1,
        Math.ceil(filterData().length / state.pageSize)
      );
      if (state.page === totalPages) return;
      updateState({ page: totalPages });
    }
  });
}

// TODO 5: Initial render
render();
