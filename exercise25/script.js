// Exercise 25: Dashboard
// Complete the TODOs below

const timeframes = ["7d", "30d", "90d"];
const segments = ["all", "enterprise", "growth", "smb"];

const baseline = {
  "7d": {
    signups: 420,
    activation: 46,
    revenue: 82000,
    churn: 2.1,
    funnel: [
      { label: "Visited marketing site", count: 5400 },
      { label: "Started signup", count: 1900 },
      { label: "Completed signup", count: 680 },
      { label: "Activated", count: 314 },
    ],
  },
  "30d": {
    signups: 1800,
    activation: 51,
    revenue: 304000,
    churn: 2.5,
    funnel: [
      { label: "Visited marketing site", count: 19800 },
      { label: "Started signup", count: 6200 },
      { label: "Completed signup", count: 2280 },
      { label: "Activated", count: 1160 },
    ],
  },
  "90d": {
    signups: 5200,
    activation: 48,
    revenue: 881000,
    churn: 3.1,
    funnel: [
      { label: "Visited marketing site", count: 52000 },
      { label: "Started signup", count: 15800 },
      { label: "Completed signup", count: 5600 },
      { label: "Activated", count: 2680 },
    ],
  },
};

const segmentAdjustments = {
  all: { signups: 1, activation: 1, revenue: 1, churn: 1 },
  enterprise: { signups: 0.32, activation: 1.08, revenue: 1.9, churn: 0.7 },
  growth: { signups: 0.44, activation: 1.02, revenue: 1.1, churn: 0.9 },
  smb: { signups: 0.24, activation: 0.95, revenue: 0.6, churn: 1.3 },
};

const experiments = [
  {
    id: "exp-activation",
    name: "Guided onboarding",
    owner: "Ava",
    goal: "Improve activation rate",
    status: "Running",
    uplift: "+8.4%",
    confidence: 92,
    progress: 68,
    summary:
      "Variant B with milestone checklist is trending toward meaningful lift among growth segment.",
  },
  {
    id: "exp-upsell",
    name: "Usage-based upgrades",
    owner: "Maya",
    goal: "Increase ARPA",
    status: "Planned",
    uplift: "TBD",
    confidence: 0,
    progress: 22,
    summary:
      "Pricing research complete. Waiting for billing API updates before launch.",
  },
  {
    id: "exp-lifecycle",
    name: "Lifecycle nudges",
    owner: "Theo",
    goal: "Reduce churn",
    status: "Running",
    uplift: "+3.1%",
    confidence: 74,
    progress: 41,
    summary:
      "Email variant with progressive profiling is outperforming control for SMB accounts.",
  },
  {
    id: "exp-paywall",
    name: "Paywall copy",
    owner: "Liam",
    goal: "Boost conversion",
    status: "Paused",
    uplift: "-1.4%",
    confidence: 80,
    progress: 58,
    summary:
      "Pausing to iterate on design. Variant reduced upgrade intent in enterprise segment.",
  },
];

const activityFeed = [
  {
    id: "a-1",
    type: "update",
    title: "Activation pilot expanded",
    detail: "Cohort Beta-12 unlocked for 25 additional seats.",
    ts: "2024-03-05T09:30:00Z",
  },
  {
    id: "a-2",
    type: "alert",
    title: "Churn ticked up 0.4 points",
    detail: "Monitoring lifecycle experiment impact on SMB segment.",
    ts: "2024-03-05T08:05:00Z",
  },
  {
    id: "a-3",
    type: "task",
    title: "Exec briefing deck ready",
    detail: "Slides available in shared drive.",
    ts: "2024-03-04T18:15:00Z",
  },
  {
    id: "a-4",
    type: "update",
    title: "PQL scoring deployed",
    detail: "Now visible in CRM with daily refresh.",
    ts: "2024-03-04T12:20:00Z",
  },
];

const taskList = [
  {
    id: "t-1",
    label: "Ship activation insights to success team",
    owner: "Ava",
    due: "Today",
    done: false,
  },
  {
    id: "t-2",
    label: "Finalize billing API changes",
    owner: "Nora",
    due: "In 2 days",
    done: false,
  },
  {
    id: "t-3",
    label: "Draft lifecycle comms copy",
    owner: "Maya",
    due: "Tomorrow",
    done: true,
  },
];

// TODO 1: Define your state object
const state = {
  timeframe: "7d",
  segment: "all",
  selectedExperiment: "exp-activation",
  activityFilter: "all",
  tasks: taskList,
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

const formatCurrency = (value) =>
  `$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

const formatPercent = (value, fraction = 1) =>
  `${value.toFixed(fraction).replace(/\.0+$/, "")}%`;

const computeMetrics = () => {
  const base = baseline[state.timeframe];
  const modifier = segmentAdjustments[state.segment];
  const signups = Math.round(base.signups * modifier.signups);
  const revenue = Math.round(base.revenue * modifier.revenue);
  const activation = Math.max(
    0,
    Math.min(100, base.activation * modifier.activation)
  );
  const churn = Math.max(0, base.churn * modifier.churn);
  return { signups, revenue, activation, churn };
};

const computeFunnel = () => {
  const base = baseline[state.timeframe].funnel;
  const modifier = segmentAdjustments[state.segment];
  return base.map((step, index) => {
    const count = Math.round(step.count * modifier.signups);
    const prev = index === 0 ? step.count : base[index - 1].count;
    const conversion = index === 0 ? 100 : ((step.count / prev) * 100).toFixed(1);
    return {
      label: step.label,
      count,
      conversion: index === 0 ? "100%" : `${conversion}%`,
    };
  });
};

const selectedExperiment = () =>
  experiments.find((item) => item.id === state.selectedExperiment) ||
  experiments[0];

const filteredActivity = () =>
  activityFeed.filter(
    (item) =>
      state.activityFilter === "all" || item.type === state.activityFilter
  );

const renderFunnel = () =>
  computeFunnel()
    .map(
      (step, index) => `
        <div class="funnel-step">
          <div class="label">${escapeHtml(step.label)}</div>
          <div class="bar" style="width:${100 - index * 12}%;">
            <span>${step.count.toLocaleString()}</span>
            <span>${step.conversion}</span>
          </div>
        </div>
      `
    )
    .join("");

const renderExperiments = () =>
  experiments
    .map((experiment) => {
      const active = experiment.id === state.selectedExperiment ? "active" : "";
      return `
        <tr class="${active}" data-action="selectExperiment" data-id="${experiment.id}">
          <td>
            <strong>${escapeHtml(experiment.name)}</strong>
            <span>${escapeHtml(experiment.goal)}</span>
          </td>
          <td>${escapeHtml(experiment.owner)}</td>
          <td>${escapeHtml(experiment.status)}</td>
          <td>${escapeHtml(experiment.uplift)}</td>
          <td>
            <div class="progress">
              <div class="fill" style="width:${experiment.progress}%"></div>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

const renderTasks = () =>
  state.tasks
    .map(
      (task) => `
        <li>
          <label>
            <input
              type="checkbox"
              data-action="toggleTask"
              data-id="${task.id}"
              ${task.done ? "checked" : ""}
            >
            <span class="${task.done ? "done" : ""}">${escapeHtml(
      task.label
    )}</span>
          </label>
          <div class="meta">
            <span>${escapeHtml(task.owner)}</span>
            <span>${escapeHtml(task.due)}</span>
          </div>
        </li>
      `
    )
    .join("");

const renderActivity = () =>
  filteredActivity()
    .map(
      (item) => `
        <li class="${item.type}">
          <div>
            <strong>${escapeHtml(item.title)}</strong>
            <p>${escapeHtml(item.detail)}</p>
          </div>
          <time>${new Date(item.ts).toLocaleString([], {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}</time>
        </li>
      `
    )
    .join("");

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  const metrics = computeMetrics();
  const experiment = selectedExperiment();

  app.innerHTML = `
    <div class="dashboard-app">
      <header class="top-bar">
        <div>
          <h1>Activation Command Center</h1>
          <p>Monitor product performance, experiments, and operational tasks.</p>
        </div>
        <div class="filters">
          <label>
            Timeframe
            <select id="timeframeSelect">
              ${timeframes
                .map(
                  (frame) => `
                    <option value="${frame}" ${
                    state.timeframe === frame ? "selected" : ""
                  }>${frame}</option>
                  `
                )
                .join("")}
            </select>
          </label>
          <label>
            Segment
            <select id="segmentSelect">
              ${segments
                .map(
                  (segment) => `
                    <option value="${segment}" ${
                    state.segment === segment ? "selected" : ""
                  }>
                      ${
                        segment === "all"
                          ? "All segments"
                          : segment.charAt(0).toUpperCase() + segment.slice(1)
                      }
                    </option>
                  `
                )
                .join("")}
            </select>
          </label>
        </div>
      </header>

      <section class="summary-cards">
        <article>
          <h2>New signups</h2>
          <p>${metrics.signups.toLocaleString()}</p>
          <span>vs baseline +12%</span>
        </article>
        <article>
          <h2>Activation rate</h2>
          <p>${formatPercent(metrics.activation)}</p>
          <span>Target 50%</span>
        </article>
        <article>
          <h2>Recurring revenue</h2>
          <p>${formatCurrency(metrics.revenue)}</p>
          <span>Per segment performance</span>
        </article>
        <article>
          <h2>Monthly churn</h2>
          <p>${formatPercent(metrics.churn)}</p>
          <span>Watchlist threshold 3%</span>
        </article>
      </section>

      <section class="grid">
        <div class="card funnel-card">
          <header>
            <h2>Activation funnel</h2>
            <p>Segment adjusted conversion snapshot</p>
          </header>
          <div class="funnel">
            ${renderFunnel()}
          </div>
        </div>

        <div class="card experiments-card">
          <header>
            <h2>Experiments</h2>
            <p>Click a row to dive into details</p>
          </header>
          <table class="experiments">
            <thead>
              <tr>
                <th>Initiative</th>
                <th>Owner</th>
                <th>Status</th>
                <th>Uplift</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              ${renderExperiments()}
            </tbody>
          </table>
        </div>

        <div class="card experiment-detail">
          <header>
            <h2>${escapeHtml(experiment.name)}</h2>
            <span>${escapeHtml(experiment.goal)}</span>
          </header>
          <ul>
            <li><strong>Owner:</strong> ${escapeHtml(experiment.owner)}</li>
            <li><strong>Status:</strong> ${escapeHtml(experiment.status)}</li>
            <li><strong>Lift:</strong> ${escapeHtml(experiment.uplift)}</li>
            <li><strong>Confidence:</strong> ${experiment.confidence}%</li>
          </ul>
          <p class="summary">${escapeHtml(experiment.summary)}</p>
        </div>

        <div class="card tasks-card">
          <header>
            <h2>Squad checklist</h2>
            <p>${state.tasks.filter((task) => !task.done).length} open items</p>
          </header>
          <ul class="tasks">
            ${renderTasks()}
          </ul>
        </div>

        <div class="card activity-card">
          <header>
            <h2>Signals</h2>
            <div class="tabs">
              <button type="button" data-action="activityFilter" data-value="all" ${
                state.activityFilter === "all" ? "class='active'" : ""
              }>All</button>
              <button type="button" data-action="activityFilter" data-value="update" ${
                state.activityFilter === "update" ? "class='active'" : ""
              }>Updates</button>
              <button type="button" data-action="activityFilter" data-value="alert" ${
                state.activityFilter === "alert" ? "class='active'" : ""
              }>Alerts</button>
              <button type="button" data-action="activityFilter" data-value="task" ${
                state.activityFilter === "task" ? "class='active'" : ""
              }>Tasks</button>
            </div>
          </header>
          <ul class="activity">
            ${
              renderActivity() ||
              `<li class="empty">No activity for this filter.</li>`
            }
          </ul>
        </div>
      </section>
    </div>
  `;
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

if (appEl) {
  appEl.addEventListener("change", (event) => {
    if (event.target.matches("#timeframeSelect")) {
      updateState({ timeframe: event.target.value });
      return;
    }
    if (event.target.matches("#segmentSelect")) {
      updateState({ segment: event.target.value });
      return;
    }
  });

  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button && button.dataset.action === "activityFilter") {
      updateState({ activityFilter: button.dataset.value });
      return;
    }

    const checkbox = event.target.closest("input[type='checkbox'][data-action='toggleTask']");
    if (checkbox) {
      const id = checkbox.dataset.id;
      const tasks = state.tasks.map((task) =>
        task.id === id ? { ...task, done: checkbox.checked } : task
      );
      updateState({ tasks });
      return;
    }

    const row = event.target.closest("tr[data-action='selectExperiment']");
    if (row) {
      updateState({ selectedExperiment: row.dataset.id });
    }
  });
}

// TODO 5: Initial render
render();
