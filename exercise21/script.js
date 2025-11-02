// Exercise 21: Calendar
// Complete the TODOs below

const events = [
  {
    id: "evt-ops-sync",
    title: "Operations sync",
    date: "2024-03-04",
    time: "09:00",
    type: "Sync",
    location: "Zoom",
    attendees: ["Ava", "Noah"],
    agenda: "Review launch readiness checklist.",
  },
  {
    id: "evt-research",
    title: "Customer discovery interviews",
    date: "2024-03-05",
    time: "13:00",
    type: "Research",
    location: "Hybrid",
    attendees: ["Maya"],
    agenda: "Three 30-minute interviews with beta cohort.",
  },
  {
    id: "evt-qa",
    title: "QA sign-off",
    date: "2024-03-07",
    time: "15:00",
    type: "Review",
    location: "War room",
    attendees: ["Priya", "Nora"],
    agenda: "Finalize regression issues before release.",
  },
  {
    id: "evt-lifecycle",
    title: "Lifecycle experiment stand-up",
    date: "2024-03-08",
    time: "10:30",
    type: "Stand-up",
    location: "Slack huddle",
    attendees: ["Theo", "Isla", "Caleb"],
    agenda: "Decide on variant rollout and tracking.",
  },
  {
    id: "evt-retro",
    title: "Sprint retro",
    date: "2024-03-12",
    time: "16:00",
    type: "Workshop",
    location: "Team room 3B",
    attendees: ["Squad Ridge"],
    agenda: "Celebrate wins and capture action items.",
  },
  {
    id: "evt-exec-brief",
    title: "Executive briefing",
    date: "2024-03-14",
    time: "11:00",
    type: "Briefing",
    location: "Boardroom",
    attendees: ["Exec team"],
    agenda: "Share north-star metrics and roadmap decisions.",
  },
  {
    id: "evt-beta",
    title: "Beta kickoff",
    date: "2024-03-18",
    time: "09:30",
    type: "Workshop",
    location: "Customer HQ",
    attendees: ["Ava", "Owen"],
    agenda: "Onboard pilot customers and outline success plan.",
  },
  {
    id: "evt-design-review",
    title: "Design review",
    date: "2024-03-21",
    time: "14:00",
    type: "Review",
    location: "Figma Live",
    attendees: ["Liam", "Nora"],
    agenda: "Collect feedback on final component specs.",
  },
  {
    id: "evt-townhall",
    title: "Product town hall",
    date: "2024-03-27",
    time: "12:00",
    type: "All-hands",
    location: "Auditorium",
    attendees: ["All staff"],
    agenda: "Update org on strategic bets and timeline.",
  },
];

const eventTypes = [
  "All",
  ...Array.from(new Set(events.map((event) => event.type))),
];

// TODO 1: Define your state object
const state = {
  currentMonth: new Date(),
  selectedDate: new Date(),
  events,
  typeFilter: "All",
  search: "",
  drafting: false,
  draft: {
    title: "",
    date: "",
    time: "09:00",
    type: "Sync",
    location: "",
    attendees: "",
    agenda: "",
  },
};

// TODO 2: Create updateState function
function updateState(changes) {
  Object.assign(state, changes);
  render();
}

const startOfMonth = (date) => {
  const start = new Date(date);
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  return start;
};

const startOfCalendar = (date) => {
  const first = startOfMonth(date);
  const day = first.getDay();
  const diff = day;
  const calendarStart = new Date(first);
  calendarStart.setDate(first.getDate() - diff);
  return calendarStart;
};

const addDays = (date, days) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

const formatDateKey = (date) =>
  date.toISOString().slice(0, 10);

const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const filteredEvents = () => {
  const keyword = state.search.trim().toLowerCase();
  return state.events.filter((event) => {
    if (state.typeFilter !== "All" && event.type !== state.typeFilter)
      return false;
    if (!keyword) return true;
    const haystack = `${event.title} ${event.location} ${event.attendees.join(
      " "
    )} ${event.agenda}`.toLowerCase();
    return haystack.includes(keyword);
  });
};

const eventsByDate = () => {
  const map = new Map();
  for (const event of filteredEvents()) {
    const key = event.date;
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(event);
  }
  return map;
};

const formatMonthLabel = (date) =>
  date.toLocaleDateString(undefined, { month: "long", year: "numeric" });

const formatTime = (value) => {
  const [hours, minutes] = value.split(":").map((part) => parseInt(part, 10));
  const date = new Date();
  date.setHours(hours, minutes);
  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
};

const TYPES = ["Sync", "Research", "Review", "Stand-up", "Workshop", "Briefing", "All-hands"];

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  const monthStart = startOfMonth(state.currentMonth);
  const calendarStart = startOfCalendar(state.currentMonth);
  const today = new Date();
  const selected = new Date(state.selectedDate);
  const dates = [];
  for (let week = 0; week < 6; week += 1) {
    const row = [];
    for (let day = 0; day < 7; day += 1) {
      const current = addDays(calendarStart, week * 7 + day);
      row.push(current);
    }
    dates.push(row);
  }

  const eventsMap = eventsByDate();

  const grid = dates
    .map((week) => {
      const cells = week
        .map((date) => {
          const key = formatDateKey(date);
          const dayEvents = eventsMap.get(key) || [];
          const inMonth = date.getMonth() === monthStart.getMonth();
          const isToday = sameDay(date, today);
          const isSelected = sameDay(date, selected);
          const classes = [
            "day",
            inMonth ? "in-month" : "out-month",
            isToday ? "today" : "",
            isSelected ? "selected" : "",
          ]
            .filter(Boolean)
            .join(" ");
          const preview = dayEvents
            .slice(0, 3)
            .map(
              (event) => `
                <span class="event" data-type="${event.type}">
                  ${event.time} · ${event.title}
                </span>
              `
            )
            .join("");
          const overflow =
            dayEvents.length > 3
              ? `<span class="more">+${dayEvents.length - 3} more</span>`
              : "";
          return `
            <button class="${classes}" data-action="selectDate" data-date="${key}">
              <span class="date-number">${date.getDate()}</span>
              <div class="preview">${preview}${overflow}</div>
            </button>
          `;
        })
        .join("");
      return `<div class="week">${cells}</div>`;
    })
    .join("");

  const selectedKey = formatDateKey(selected);
  const dayEvents = eventsMap.get(selectedKey) || [];
  const agenda = dayEvents
    .map((event) => {
      const attendees = event.attendees.join(", ");
      return `
        <article class="agenda-item" data-type="${event.type}">
          <header>
            <span class="time">${formatTime(event.time)}</span>
            <span class="type">${event.type}</span>
          </header>
          <h3>${event.title}</h3>
          <p>${event.agenda}</p>
          <footer>
            <span>${event.location}</span>
            <span>${attendees}</span>
          </footer>
        </article>
      `;
    })
    .join("");

  const draft = state.draft;

  app.innerHTML = `
    <div class="calendar-app">
      <header class="controls">
        <div class="nav">
          <button type="button" data-action="prevMonth">←</button>
          <h1>${formatMonthLabel(monthStart)}</h1>
          <button type="button" data-action="nextMonth">→</button>
          <button type="button" data-action="today">Today</button>
        </div>
        <div class="filters">
          <select id="typeFilter">
            ${eventTypes
              .map(
                (type) => `
                  <option value="${type}" ${
                  state.typeFilter === type ? "selected" : ""
                }>${type}</option>
                `
              )
              .join("")}
          </select>
          <input
            type="search"
            id="searchInput"
            placeholder="Search events, people, locations..."
            value="${state.search}"
          >
          <button type="button" data-action="toggleDraft">
            ${state.drafting ? "Close form" : "New event"}
          </button>
        </div>
      </header>

      <section class="calendar">
        <div class="weekdays">
          ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
            .map((day) => `<span>${day}</span>`)
            .join("")}
        </div>
        <div class="grid">${grid}</div>
      </section>

      <section class="sidebar">
        <header>
          <h2>${selected.toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}</h2>
          <span>${dayEvents.length} ${dayEvents.length === 1 ? "event" : "events"}</span>
        </header>
        <div class="agenda">
          ${
            agenda ||
            `<div class="empty">No events scheduled. Add a session or select another day.</div>`
          }
        </div>
        ${
          state.drafting
            ? `
            <form class="event-form" data-action="createEvent">
              <h3>Add event</h3>
              <label>
                Title
                <input type="text" name="title" value="${draft.title}" required>
              </label>
              <label>
                Date
                <input type="date" name="date" value="${draft.date || selectedKey}" required>
              </label>
              <label>
                Time
                <input type="time" name="time" value="${draft.time}" required>
              </label>
              <label>
                Type
                <select name="type">
                  ${TYPES.map(
                    (type) => `
                      <option value="${type}" ${
                      draft.type === type ? "selected" : ""
                    }>${type}</option>
                    `
                  ).join("")}
                </select>
              </label>
              <label>
                Location
                <input type="text" name="location" value="${draft.location}">
              </label>
              <label>
                Attendees
                <input type="text" name="attendees" value="${draft.attendees}">
              </label>
              <label>
                Agenda
                <textarea name="agenda" rows="3">${draft.agenda}</textarea>
              </label>
              <div class="actions">
                <button type="submit">Save event</button>
              </div>
            </form>
          `
            : ""
        }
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

    if (action === "prevMonth") {
      const month = new Date(state.currentMonth);
      month.setMonth(month.getMonth() - 1);
      updateState({ currentMonth: month });
      return;
    }

    if (action === "nextMonth") {
      const month = new Date(state.currentMonth);
      month.setMonth(month.getMonth() + 1);
      updateState({ currentMonth: month });
      return;
    }

    if (action === "today") {
      const today = new Date();
      updateState({ currentMonth: today, selectedDate: today });
      return;
    }

    if (action === "toggleDraft") {
      updateState({
        drafting: !state.drafting,
        draft: state.drafting
          ? {
              title: "",
              date: "",
              time: "09:00",
              type: "Sync",
              location: "",
              attendees: "",
              agenda: "",
            }
          : {
              title: "",
              date: formatDateKey(new Date(state.selectedDate)),
              time: "09:00",
              type: "Sync",
              location: "",
              attendees: "",
              agenda: "",
            },
      });
      return;
    }

    if (action === "selectDate") {
      const iso = button.dataset.date;
      const nextDate = new Date(iso);
      updateState({ selectedDate: nextDate });
    }
  });

  appEl.addEventListener("change", (event) => {
    if (event.target.matches("#typeFilter")) {
      updateState({ typeFilter: event.target.value });
      return;
    }
    if (event.target.matches("#searchInput")) {
      updateState({ search: event.target.value });
      return;
    }
    const form = event.target.closest(".event-form");
    if (form) {
      const formData = new FormData(form);
      updateState({
        draft: {
          title: formData.get("title") || "",
          date: formData.get("date") || "",
          time: formData.get("time") || "09:00",
          type: formData.get("type") || "Sync",
          location: formData.get("location") || "",
          attendees: formData.get("attendees") || "",
          agenda: formData.get("agenda") || "",
        },
      });
    }
  });

  appEl.addEventListener("input", (event) => {
    if (event.target.matches("#searchInput")) {
      updateState({ search: event.target.value });
    }
    const form = event.target.closest(".event-form");
    if (form) {
      const formData = new FormData(form);
      updateState({
        draft: {
          title: formData.get("title") || "",
          date: formData.get("date") || "",
          time: formData.get("time") || "09:00",
          type: formData.get("type") || "Sync",
          location: formData.get("location") || "",
          attendees: formData.get("attendees") || "",
          agenda: formData.get("agenda") || "",
        },
      });
    }
  });

  appEl.addEventListener("submit", (event) => {
    if (event.target.dataset.action === "createEvent") {
      event.preventDefault();
      const formData = new FormData(event.target);
      const title = (formData.get("title") || "").trim();
      const date = formData.get("date") || formatDateKey(new Date());
      if (!title) return;
      const newEvent = {
        id: `evt-${Date.now().toString(16)}`,
        title,
        date,
        time: formData.get("time") || "09:00",
        type: formData.get("type") || "Sync",
        location: formData.get("location") || "",
        attendees: (formData.get("attendees") || "")
          .split(",")
          .map((name) => name.trim())
          .filter(Boolean),
        agenda: formData.get("agenda") || "",
      };
      updateState({
        events: [...state.events, newEvent],
        drafting: false,
        draft: {
          title: "",
          date: "",
          time: "09:00",
          type: "Sync",
          location: "",
          attendees: "",
          agenda: "",
        },
      });
    }
  });
}

// TODO 5: Initial render
render();
