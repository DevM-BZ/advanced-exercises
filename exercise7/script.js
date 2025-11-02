// Exercise 7: Modal Dialog System
// Complete the TODOs below

// TODO 1: Define your state object
const state = {
  activeModal: null,
  allowOverlayClose: true,
  logs: [],
  modalForm: {
    name: "",
    email: "",
    message: "",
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

  const renderModal = () => {
    if (!state.activeModal) return "";
    if (state.activeModal === "welcome") {
      return `
        <div class="modal-overlay" data-role="overlay">
          <div class="modal">
            <div class="modal-header">
              <h3>Welcome!</h3>
              <button type="button" class="icon-btn" data-action="closeModal" aria-label="Close">✖</button>
            </div>
            <div class="modal-body">
              <p>Thanks for exploring the modal system. You can open different modal types and manage user interactions centrally.</p>
            </div>
            <div class="modal-footer">
              <button type="button" data-action="closeModal">Got it</button>
            </div>
          </div>
        </div>
      `;
    }

    if (state.activeModal === "confirm") {
      return `
        <div class="modal-overlay" data-role="overlay">
          <div class="modal warning">
            <div class="modal-header">
              <h3>Delete Item</h3>
              <button type="button" class="icon-btn" data-action="closeModal" aria-label="Close">✖</button>
            </div>
            <div class="modal-body">
              <p>Are you sure you want to delete this record? This action cannot be undone.</p>
            </div>
            <div class="modal-footer">
              <button type="button" class="secondary" data-action="cancelConfirm">Cancel</button>
              <button type="button" data-action="confirmDelete">Yes, delete</button>
            </div>
          </div>
        </div>
      `;
    }

    if (state.activeModal === "contact") {
      return `
        <div class="modal-overlay" data-role="overlay">
          <div class="modal contact">
            <div class="modal-header">
              <h3>Contact Support</h3>
              <button type="button" class="icon-btn" data-action="closeModal" aria-label="Close">✖</button>
            </div>
            <form id="contactForm" class="modal-body">
              <label>
                Name
                <input type="text" name="name" value="${escapeHtml(
                  state.modalForm.name
                )}" placeholder="Your name">
              </label>
              <label>
                Email
                <input type="email" name="email" value="${escapeHtml(
                  state.modalForm.email
                )}" placeholder="you@example.com">
              </label>
              <label>
                Message
                <textarea name="message" rows="4" placeholder="How can we help?">${escapeHtml(
                  state.modalForm.message
                )}</textarea>
              </label>
              <div class="modal-footer">
                <button type="button" class="secondary" data-action="closeModal">Cancel</button>
                <button type="submit">Send Message</button>
              </div>
            </form>
          </div>
        </div>
      `;
    }

    return "";
  };

  const logItems = state.logs
    .map(
      (entry) => `
        <li>
          <span class="time">${entry.time}</span>
          <span class="message">${escapeHtml(entry.message)}</span>
        </li>
      `
    )
    .join("");

  app.innerHTML = `
    <div class="modal-system">
      <h2>Modal Dialog Playground</h2>
      <p class="hint">Open different modal types, control dismissal behaviour, and track interaction history.</p>

      <div class="control-group">
        <button type="button" data-action="openModal" data-modal="welcome">Show Welcome Modal</button>
        <button type="button" data-action="openModal" data-modal="confirm">Show Confirm Modal</button>
        <button type="button" data-action="openModal" data-modal="contact">Contact Support</button>
      </div>

      <label class="toggle">
        <input type="checkbox" id="overlayToggle" ${
          state.allowOverlayClose ? "checked" : ""
        }>
        Allow closing by clicking the backdrop
      </label>

      <section class="activity">
        <div class="activity-header">
          <h3>Activity Log</h3>
          <button type="button" class="secondary" data-action="clearLog" ${
            state.logs.length === 0 ? "disabled" : ""
          }>Clear Log</button>
        </div>
        <ul class="log-list">
          ${
            logItems ||
            `<li class="empty">No interactions yet. Try opening a modal.</li>`
          }
        </ul>
      </section>

      ${renderModal()}
    </div>
  `;
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

const formatTime = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

const nextLogs = (message) => [
  {
    id: `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    message,
    time: formatTime(),
  },
  ...state.logs,
].slice(0, 12);

if (appEl) {
  appEl.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;

    const action = target.dataset.action;
    if (action === "openModal") {
      const modal = target.dataset.modal;
      if (!modal) return;
      updateState({
        activeModal: modal,
        modalForm: modal === "contact" ? { name: "", email: "", message: "" } : state.modalForm,
        logs: nextLogs(`Opened "${modal}" modal`),
      });
      return;
    }

    if (action === "closeModal") {
      updateState({
        activeModal: null,
        modalForm: { name: "", email: "", message: "" },
        logs: nextLogs("Closed modal"),
      });
      return;
    }

    if (action === "cancelConfirm") {
      updateState({
        activeModal: null,
        logs: nextLogs("Cancelled deletion"),
      });
      return;
    }

    if (action === "confirmDelete") {
      updateState({
        activeModal: null,
        logs: nextLogs("Confirmed deletion"),
      });
      return;
    }

    if (action === "clearLog") {
      if (state.logs.length === 0) return;
      updateState({ logs: [] });
    }
  });

  appEl.addEventListener("change", (event) => {
    if (event.target.matches("#overlayToggle")) {
      updateState({
        allowOverlayClose: event.target.checked,
        logs: nextLogs(
          event.target.checked
            ? "Enabled backdrop dismissal"
            : "Disabled backdrop dismissal"
        ),
      });
    }
  });

  appEl.addEventListener("click", (event) => {
    if (event.target.dataset.role !== "overlay") return;
    if (!state.allowOverlayClose) return;
    if (!state.activeModal) return;
    updateState({
      activeModal: null,
      modalForm: { name: "", email: "", message: "" },
      logs: nextLogs("Closed modal via backdrop"),
    });
  });

  appEl.addEventListener("input", (event) => {
    if (!state.activeModal || state.activeModal !== "contact") return;
    if (event.target.name === "name") {
      state.modalForm.name = event.target.value;
    } else if (event.target.name === "email") {
      state.modalForm.email = event.target.value;
    } else if (event.target.name === "message") {
      state.modalForm.message = event.target.value;
    }
  });

  appEl.addEventListener("submit", (event) => {
    if (event.target.matches("#contactForm")) {
      event.preventDefault();
      const name = state.modalForm.name.trim();
      const email = state.modalForm.email.trim();
      const message = state.modalForm.message.trim();
      if (!name || !email || !message) {
        updateState({
          logs: nextLogs(
            "Contact form submission failed: all fields are required"
          ),
        });
        return;
      }
      updateState({
        activeModal: null,
        modalForm: { name: "", email: "", message: "" },
        logs: nextLogs(`Submitted contact form (${email})`),
      });
    }
  });
}

// TODO 5: Initial render
render();
