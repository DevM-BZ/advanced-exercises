// Exercise 11: Search & Filter
// Complete the TODOs below

// TODO 1: Define your state object
const state = {
  dataset: [
    {
      id: "talent-01",
      name: "Ava Johnson",
      role: "Product Designer",
      location: "Remote",
      availability: "Available",
      summary: "Crafts elegant design systems with accessibility baked in.",
      skills: ["Figma", "Design Systems", "User Research"],
    },
    {
      id: "talent-02",
      name: "Liam Patel",
      role: "Frontend Engineer",
      location: "Austin, TX",
      availability: "Booked",
      summary: "Builds high-performance interfaces with modern web tooling.",
      skills: ["React", "TypeScript", "Testing"],
    },
    {
      id: "talent-03",
      name: "Noah Clarke",
      role: "Product Manager",
      location: "Remote",
      availability: "Available",
      summary: "Aligns teams around outcomes and ships experiments weekly.",
      skills: ["Roadmapping", "OKRs", "Discovery"],
    },
    {
      id: "talent-04",
      name: "Zara Reed",
      role: "Marketing Strategist",
      location: "New York, NY",
      availability: "Available",
      summary: "Drives lifecycle campaigns with storytelling and analytics.",
      skills: ["Lifecycle", "Copywriting", "Analytics"],
    },
    {
      id: "talent-05",
      name: "Maya Johnson",
      role: "Full Stack Engineer",
      location: "Seattle, WA",
      availability: "Booked",
      summary: "Delivers resilient APIs and delightful product experiences.",
      skills: ["Node.js", "GraphQL", "React"],
    },
    {
      id: "talent-06",
      name: "Ethan Ross",
      role: "UX Researcher",
      location: "Remote",
      availability: "Available",
      summary: "Uncovers customer insights that shape long-term product bets.",
      skills: ["Interviews", "Surveys", "Synthesis"],
    },
    {
      id: "talent-07",
      name: "Isla Grant",
      role: "Customer Success Lead",
      location: "Denver, CO",
      availability: "Available",
      summary: "Creates proactive retention playbooks for enterprise customers.",
      skills: ["Playbooks", "Training", "Operations"],
    },
    {
      id: "talent-08",
      name: "Leo Fischer",
      role: "Data Analyst",
      location: "Remote",
      availability: "Booked",
      summary: "Transforms metrics into actionable recommendations.",
      skills: ["SQL", "Dashboards", "Forecasting"],
    },
    {
      id: "talent-09",
      name: "Emma Flores",
      role: "Brand Designer",
      location: "Los Angeles, CA",
      availability: "Available",
      summary: "Shapes memorable visual identities and product narratives.",
      skills: ["Branding", "Illustration", "Motion"],
    },
    {
      id: "talent-10",
      name: "Caleb Rivera",
      role: "Sales Engineer",
      location: "Chicago, IL",
      availability: "Available",
      summary: "Bridges product capabilities with customer use-cases.",
      skills: ["Solutions", "Demos", "Enablement"],
    },
  ],
  query: "",
  roleFilter: "all",
  locationFilter: "all",
  availabilityFilter: "all",
  selectedSkills: [],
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

  const escapeRegExp = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const highlight = (text) => {
    const query = state.query.trim();
    if (!query) return escapeHtml(text);
    const pattern = new RegExp(escapeRegExp(query), "gi");
    let lastIndex = 0;
    let result = "";
    let match;
    while ((match = pattern.exec(text)) !== null) {
      result += escapeHtml(text.slice(lastIndex, match.index));
      result += `<mark>${escapeHtml(match[0])}</mark>`;
      lastIndex = pattern.lastIndex;
    }
    result += escapeHtml(text.slice(lastIndex));
    return result;
  };

  const matchesFilters = (entry) => {
    if (state.roleFilter !== "all" && entry.role !== state.roleFilter) {
      return false;
    }
    if (
      state.locationFilter !== "all" &&
      entry.location !== state.locationFilter
    ) {
      return false;
    }
    if (
      state.availabilityFilter !== "all" &&
      entry.availability !== state.availabilityFilter
    ) {
      return false;
    }
    if (state.selectedSkills.length > 0) {
      const hasAll = state.selectedSkills.every((skill) =>
        entry.skills.includes(skill)
      );
      if (!hasAll) return false;
    }

    const keyword = state.query.trim().toLowerCase();
    if (!keyword) return true;
    const haystack = `${entry.name} ${entry.role} ${entry.summary} ${entry.location} ${entry.skills.join(
      " "
    )}`.toLowerCase();
    return haystack.includes(keyword);
  };

  const filtered = state.dataset.filter(matchesFilters);

  const uniqueRoles = [
    "all",
    ...new Set(state.dataset.map((item) => item.role)),
  ];

  const uniqueLocations = [
    "all",
    ...new Set(state.dataset.map((item) => item.location)),
  ];

  const allSkills = Array.from(
    new Set(state.dataset.flatMap((item) => item.skills))
  );

  const activeFilters = [
    state.roleFilter !== "all" ? `Role: ${state.roleFilter}` : null,
    state.locationFilter !== "all" ? `Location: ${state.locationFilter}` : null,
    state.availabilityFilter !== "all"
      ? `Availability: ${state.availabilityFilter}`
      : null,
    ...state.selectedSkills.map((skill) => `Skill: ${skill}`),
  ].filter(Boolean);

  const cards = filtered
    .map(
      (entry) => `
        <article class="result-card" data-id="${entry.id}">
          <header>
            <h3>${highlight(entry.name)}</h3>
            <span class="badge ${entry.availability
              .toLowerCase()
              .replace(/\s+/g, "-")}">${entry.availability}</span>
          </header>
          <p class="role">${highlight(entry.role)} · ${highlight(
        entry.location
      )}</p>
          <p class="summary">${highlight(entry.summary)}</p>
          <footer>
            ${entry.skills
              .map(
                (skill) =>
                  `<span class="chip ${state.selectedSkills.includes(skill) ? "active" : ""}" data-action="toggleSkill" data-skill="${skill}">${highlight(
                    skill
                  )}</span>`
              )
              .join("")}
          </footer>
        </article>
      `
    )
    .join("");

  app.innerHTML = `
    <div class="search-app">
      <header class="search-header">
        <h2>Talent Directory</h2>
        <p>Search by keyword, filter by attributes, and surface specialists quickly.</p>
      </header>

      <section class="filters">
        <div class="field">
          <label for="searchInput">Search</label>
          <input
            id="searchInput"
            type="search"
            placeholder="Search by name, role, skills..."
            value="${escapeHtml(state.query)}"
          >
        </div>
        <div class="field">
          <label for="roleSelect">Role</label>
          <select id="roleSelect">
            ${uniqueRoles
              .map(
                (role) => `
                  <option value="${role}" ${
                  state.roleFilter === role ? "selected" : ""
                }>${role === "all" ? "All roles" : role}</option>
                `
              )
              .join("")}
          </select>
        </div>
        <div class="field">
          <label for="locationSelect">Location</label>
          <select id="locationSelect">
            ${uniqueLocations
              .map(
                (location) => `
                  <option value="${location}" ${
                  state.locationFilter === location ? "selected" : ""
                }>${location === "all" ? "All locations" : location}</option>
                `
              )
              .join("")}
          </select>
        </div>
        <div class="field">
          <label for="availabilitySelect">Availability</label>
          <select id="availabilitySelect">
            ${["all", "Available", "Booked"]
              .map(
                (status) => `
                  <option value="${status}" ${
                  state.availabilityFilter === status ? "selected" : ""
                }>${status === "all" ? "All" : status}</option>
                `
              )
              .join("")}
          </select>
        </div>
      </section>

      <section class="skills">
        <h3>Filter by skills</h3>
        <div class="skill-cloud">
          ${allSkills
            .map(
              (skill) => `
                <button
                  type="button"
                  class="skill-btn ${state.selectedSkills.includes(skill) ? "active" : ""}"
                  data-action="toggleSkill"
                  data-skill="${skill}"
                >
                  ${escapeHtml(skill)}
                </button>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="active-filters">
        ${
          activeFilters.length > 0
            ? `
              <div class="chips">
                ${activeFilters
                  .map(
                    (filter) => `
                      <span class="chip">${escapeHtml(filter)}</span>
                    `
                  )
                  .join("")}
              </div>
              <button type="button" class="secondary" data-action="clearFilters">
                Clear filters
              </button>
            `
            : `<p class="hint">No filters applied.</p>`
        }
      </section>

      <section class="results">
        <header class="results-header">
          <h3>${filtered.length} ${
    filtered.length === 1 ? "match" : "matches"
  }</h3>
          <span class="subtle">${state.query ? `Searching for "${escapeHtml(
            state.query
          )}"` : "Showing all profiles"}</span>
        </header>
        <div class="cards">
          ${
            cards ||
            `<div class="empty">No profiles match your criteria. Adjust filters or try another keyword.</div>`
          }
        </div>
      </section>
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

const toggleSkill = (skill) => {
  const includes = state.selectedSkills.includes(skill);
  const nextSkills = includes
    ? state.selectedSkills.filter((item) => item !== skill)
    : [...state.selectedSkills, skill];
  updateState({
    selectedSkills: nextSkills,
  });
};

const clearFilters = () => {
  updateState({
    roleFilter: "all",
    locationFilter: "all",
    availabilityFilter: "all",
    selectedSkills: [],
  });
};

if (appEl) {
  appEl.addEventListener("input", (event) => {
    if (event.target.matches("#searchInput")) {
      updateState({
        query: event.target.value,
        focus: "search",
      });
    }
  });

  appEl.addEventListener("change", (event) => {
    if (event.target.matches("#roleSelect")) {
      updateState({ roleFilter: event.target.value });
    } else if (event.target.matches("#locationSelect")) {
      updateState({ locationFilter: event.target.value });
    } else if (event.target.matches("#availabilitySelect")) {
      updateState({ availabilityFilter: event.target.value });
    }
  });

  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button, .chip");
    if (!button) return;

    const action = button.dataset.action;

    if (action === "toggleSkill") {
      const skill = button.dataset.skill;
      if (skill) toggleSkill(skill);
      return;
    }

    if (action === "clearFilters") {
      clearFilters();
      return;
    }

    if (button.classList.contains("chip") && button.dataset.skill) {
      toggleSkill(button.dataset.skill);
    }
  });
}

// TODO 5: Initial render
render();
