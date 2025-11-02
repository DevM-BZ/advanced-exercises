// Exercise 24: Chat Interface
// Complete the TODOs below

const currentUser = {
  id: "you",
  name: "You",
  role: "Product Ops",
  avatar: "🧠",
};

const participants = [
  currentUser,
  { id: "ava", name: "Ava Johnson", role: "PM", avatar: "🌟" },
  { id: "liam", name: "Liam Chen", role: "Design", avatar: "🎨" },
  { id: "nora", name: "Nora Blake", role: "QA", avatar: "🔍" },
  { id: "maya", name: "Maya Patel", role: "Lifecycle", avatar: "✉️" },
];

const initialMessages = [
  {
    id: "m-1",
    author: "ava",
    text: "Morning, team! Sprint goal is to validate the onboarding ramp. 🎯",
    ts: "2024-03-05T09:00:00Z",
    pinned: true,
    reactions: { "👍": ["liam", "nora"], "🔥": ["maya"] },
    replies: 3,
    attachments: [],
  },
  {
    id: "m-2",
    author: "liam",
    text: "New walkthrough prototype is ready. Please try Path B, it captures the cohort feedback from last week.",
    ts: "2024-03-05T09:07:00Z",
    reactions: { "✅": ["ava"] },
    replies: 1,
    attachments: [{ name: "onboarding-pathB.fig", size: "1.4MB" }],
  },
  {
    id: "m-3",
    author: "nora",
    text: "QA blocked on event instrumentation. Need clarification on activation funnel steps to verify.",
    ts: "2024-03-05T09:10:00Z",
    reactions: {},
    replies: 0,
    attachments: [],
  },
  {
    id: "m-4",
    author: "maya",
    text: "Lifecycle experiment draft is in the doc. Looking for copy tweaks before we send to cohort Beta-12.",
    ts: "2024-03-05T09:20:00Z",
    reactions: { "✍️": ["ava", "you"] },
    replies: 2,
    attachments: [{ name: "beta12-email.docx", size: "210KB" }],
  },
];

// TODO 1: Define your state object
const state = {
  messages: initialMessages,
  draft: "",
  filter: {
    query: "",
    author: "all",
    pinnedOnly: false,
  },
  typing: [],
  quickReplies: [
    "On it! Will report back shortly.",
    "Can we align on success metrics first?",
    "Thanks—sharing updates in 15 mins.",
  ],
  showDetails: true,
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

const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const userById = (id) => participants.find((person) => person.id === id);

const filteredMessages = () => {
  const term = state.filter.query.trim().toLowerCase();
  return state.messages.filter((message) => {
    if (state.filter.pinnedOnly && !message.pinned) return false;
    if (state.filter.author !== "all" && message.author !== state.filter.author)
      return false;
    if (!term) return true;
    const haystack = `${message.text} ${message.attachments
      .map((file) => file.name)
      .join(" ")}`.toLowerCase();
    return haystack.includes(term);
  });
};

const getTypingIndicator = () =>
  state.typing
    .map((id) => userById(id)?.name)
    .filter(Boolean)
    .join(", ");

const sendMessage = () => {
  const text = state.draft.trim();
  if (!text) return;
  const message = {
    id: `m-${Date.now().toString(16)}`,
    author: currentUser.id,
    text,
    ts: new Date().toISOString(),
    reactions: {},
    replies: 0,
    attachments: [],
  };
  updateState({
    messages: [...state.messages, message],
    draft: "",
    typing: [],
  });
};

let typingTimeout = null;

const setTyping = () => {
  if (typingTimeout) clearTimeout(typingTimeout);
  if (!state.typing.includes(currentUser.id) && state.draft.trim().length > 0) {
    updateState({ typing: [...state.typing, currentUser.id] });
  }
  typingTimeout = setTimeout(() => {
    updateState({ typing: state.typing.filter((id) => id !== currentUser.id) });
  }, 2000);
};

const renderMessage = (message) => {
  const author = userById(message.author);
  const reactions = Object.entries(message.reactions);
  const attachments = (message.attachments || [])
    .map(
      (file) => `
        <a href="#" class="attachment">
          📎 ${escapeHtml(file.name)} <span>${file.size}</span>
        </a>
      `
    )
    .join("");
  const tags = [];
  if (message.pinned) tags.push(`<span class="pin">Pinned</span>`);
  if (message.replies > 0)
    tags.push(`<span class="replies">${message.replies} in thread</span>`);
  return `
    <article class="message ${message.author === currentUser.id ? "mine" : ""}">
      <div class="avatar">${author?.avatar ?? "👤"}</div>
      <div class="bubble">
        <header>
          <div>
            <strong>${author?.name ?? "Unknown"}</strong>
            <span>${author?.role ?? ""}</span>
          </div>
          <time>${formatTime(message.ts)}</time>
        </header>
        <p>${escapeHtml(message.text)}</p>
        ${attachments ? `<div class="attachments">${attachments}</div>` : ""}
        ${
          reactions.length > 0
            ? `<ul class="reactions">${reactions
                .map(
                  ([emoji, ids]) =>
                    `<li>${emoji}<span>${ids.length}</span></li>`
                )
                .join("")}</ul>`
            : ""
        }
        ${tags.length > 0 ? `<footer>${tags.join("")}</footer>` : ""}
      </div>
    </article>
  `;
};

const renderSidebar = () => {
  if (!state.showDetails) return "";
  const pinned = state.messages.filter((message) => message.pinned);
  const recent = state.messages.slice(-3);
  return `
    <aside class="sidebar">
      <div class="section">
        <h3>Channel quick facts</h3>
        <p>Members: ${participants.length}</p>
        <p>Pinned updates: ${pinned.length}</p>
        <p>Latest post: ${recent[recent.length - 1]?.text.slice(0, 45) ?? ""}…</p>
      </div>
      <div class="section">
        <h3>Pinned</h3>
        <ul class="pinned">
          ${
            pinned.length === 0
              ? `<li class="empty">No pinned messages yet.</li>`
              : pinned
                  .map(
                    (message) => `
                      <li>
                        <p>${escapeHtml(message.text)}</p>
                        <span>${formatTime(message.ts)}</span>
                      </li>
                    `
                  )
                  .join("")
          }
        </ul>
      </div>
      <div class="section">
        <h3>Recent activity</h3>
        <ul class="activity">
          ${recent
            .map(
              (message) => `
                <li>
                  <strong>${userById(message.author)?.name ?? ""}</strong>
                  <span>${escapeHtml(message.text.slice(0, 60))}${
                message.text.length > 60 ? "…" : ""
              }</span>
                </li>
              `
            )
            .join("")}
        </ul>
      </div>
    </aside>
  `;
};

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  const messages = filteredMessages();
  const typingNames = getTypingIndicator();

  app.innerHTML = `
    <div class="chat-app">
      <header class="channel-header">
        <div>
          <h1>Activation Squad · Daily</h1>
          <p>${participants.length} members · Stand-up and async updates</p>
        </div>
        <div class="filters">
          <input
            type="search"
            id="searchInput"
            placeholder="Search messages"
            value="${state.filter.query}"
          >
          <select id="authorFilter">
            <option value="all" ${
              state.filter.author === "all" ? "selected" : ""
            }>All members</option>
            ${participants
              .map(
                (person) => `
                  <option value="${person.id}" ${
                  state.filter.author === person.id ? "selected" : ""
                }>${person.name}</option>
                `
              )
              .join("")}
          </select>
          <label class="toggle">
            <input type="checkbox" id="pinnedOnly" ${
              state.filter.pinnedOnly ? "checked" : ""
            }>
            Pinned only
          </label>
          <button type="button" data-action="toggleDetails">
            ${state.showDetails ? "Hide" : "Show"} details
          </button>
        </div>
      </header>

      <div class="conversation">
        <main class="timeline">
          ${
            messages.length === 0
              ? `<div class="empty">No messages match the filters.</div>`
              : messages.map(renderMessage).join("")
          }
          ${
            typingNames
              ? `<div class="typing">${typingNames} ${
                  state.typing.length > 1 ? "are" : "is"
                } typing<span>.</span><span>.</span><span>.</span></div>`
              : ""
          }
        </main>
        ${renderSidebar()}
      </div>

      <footer class="composer">
        <div class="quick-replies">
          ${state.quickReplies
            .map(
              (reply) => `
                <button type="button" data-action="quickReply">${escapeHtml(
                  reply
                )}</button>
              `
            )
            .join("")}
        </div>
        <div class="composer-input">
          <textarea
            id="composerInput"
            rows="2"
            placeholder="Share an update..."
          >${escapeHtml(state.draft)}</textarea>
          <div class="composer-actions">
            <button type="button" data-action="attach">📎</button>
            <button type="button" data-action="send" ${
              state.draft.trim().length === 0 ? "disabled" : ""
            }>Send</button>
          </div>
        </div>
      </footer>
    </div>
  `;
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

if (appEl) {
  appEl.addEventListener("input", (event) => {
    if (event.target.matches("#composerInput")) {
      updateState({ draft: event.target.value });
      setTyping();
      return;
    }

    if (event.target.matches("#searchInput")) {
      updateState({
        filter: { ...state.filter, query: event.target.value },
      });
    }
  });

  appEl.addEventListener("change", (event) => {
    if (event.target.matches("#authorFilter")) {
      updateState({
        filter: { ...state.filter, author: event.target.value },
      });
      return;
    }
    if (event.target.matches("#pinnedOnly")) {
      updateState({
        filter: { ...state.filter, pinnedOnly: event.target.checked },
      });
    }
  });

  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const action = button.dataset.action;

    if (action === "send") {
      sendMessage();
      return;
    }

    if (action === "quickReply") {
      updateState({ draft: button.textContent });
      setTyping();
      return;
    }

    if (action === "toggleDetails") {
      updateState({ showDetails: !state.showDetails });
      return;
    }

    if (action === "attach") {
      const message = {
        id: `m-${Date.now().toString(16)}-attachment`,
        author: currentUser.id,
        text: "Uploaded draft attachment.",
        ts: new Date().toISOString(),
        reactions: {},
        replies: 0,
        attachments: [{ name: "activation-draft.docx", size: "512KB" }],
      };
      updateState({
        messages: [...state.messages, message],
      });
    }

  });
}

// TODO 5: Initial render
render();
