// Exercise 23: Form Builder
// Complete the TODOs below

const FIELD_LIBRARY = {
  text: {
    label: "Text input",
    placeholder: "Enter text...",
    required: false,
    width: "full",
  },
  email: {
    label: "Email",
    placeholder: "name@company.com",
    required: true,
    width: "full",
  },
  textarea: {
    label: "Long answer",
    placeholder: "Share more detail...",
    required: false,
    rows: 4,
    width: "full",
  },
  select: {
    label: "Dropdown",
    placeholder: "",
    required: false,
    width: "half",
    options: ["Option A", "Option B", "Option C"],
  },
  checkbox: {
    label: "Checkbox",
    required: false,
    width: "half",
    text: "I agree to the terms",
  },
  rating: {
    label: "Satisfaction",
    required: false,
    width: "half",
    scale: 5,
  },
};

const widths = ["full", "half"];

const createField = (type) => ({
  id: `${type}-${Date.now().toString(16)}-${Math.random()
    .toString(16)
    .slice(2, 6)}`,
  type,
  ...JSON.parse(JSON.stringify(FIELD_LIBRARY[type])),
});

// TODO 1: Define your state object
const state = {
  fields: [createField("text"), createField("email"), createField("textarea")],
  selectedFieldId: null,
  currentType: "text",
  previewValues: {},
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

const fieldById = (id) => state.fields.find((field) => field.id === id);

const formatSchema = () =>
  JSON.stringify(
    state.fields.map(
      ({ id, type, label, required, placeholder, width, options, text, rows, scale }) => ({
        id,
        type,
        label,
        required,
        placeholder,
        width,
        options,
        text,
        rows,
        scale,
      })
    ),
    null,
    2
  );

const renderFieldPreview = (field) => {
  const value = state.previewValues[field.id] ?? "";
  const shared = `
    data-field-id="${field.id}"
    ${field.required ? "required" : ""}
    placeholder="${field.placeholder || ""}"
  `;
  if (field.type === "text" || field.type === "email") {
    return `<input type="${field.type}" ${shared} value="${escapeHtml(
      value
    )}">`;
  }
  if (field.type === "textarea") {
    return `<textarea rows="${field.rows || 3}" ${shared}>${escapeHtml(
      value
    )}</textarea>`;
  }
  if (field.type === "select") {
    const options = (field.options || [])
      .map(
        (option) => `
          <option value="${escapeHtml(option)}" ${
          option === value ? "selected" : ""
        }>${escapeHtml(option)}</option>
        `
      )
      .join("");
    return `
      <select ${shared}>
        <option value="">Select an option</option>
        ${options}
      </select>
    `;
  }
  if (field.type === "checkbox") {
    return `
      <label class="checkbox">
        <input type="checkbox" data-field-id="${field.id}" ${
      value ? "checked" : ""
    }>
        <span>${escapeHtml(field.text || "")}</span>
      </label>
    `;
  }
  if (field.type === "rating") {
    const stars = Array.from({ length: field.scale || 5 }, (_, index) => {
      const active = Number(value) >= index + 1 ? "active" : "";
      return `<button type="button" data-field-id="${field.id}" data-value="${
        index + 1
      }" class="${active}">★</button>`;
    }).join("");
    return `<div class="rating">${stars}</div>`;
  }
  return "";
};

const renderInspector = () => {
  const field = fieldById(state.selectedFieldId);
  if (!field) {
    return `
      <div class="inspector empty">
        <p>Select a field to edit configuration.</p>
      </div>
    `;
  }
  const options =
    field.type === "select"
      ? (field.options || []).join("\n")
      : "";
  return `
    <div class="inspector">
      <h3>Field settings</h3>
      <label>
        Label
        <input
          type="text"
          data-action="updateField"
          data-key="label"
          value="${escapeHtml(field.label)}"
        >
      </label>
      ${
        "placeholder" in field
          ? `
            <label>
              Placeholder
              <input
                type="text"
                data-action="updateField"
                data-key="placeholder"
                value="${escapeHtml(field.placeholder || "")}"
              >
            </label>
          `
          : ""
      }
      ${
        "text" in field
          ? `
            <label>
              Text
              <input
                type="text"
                data-action="updateField"
                data-key="text"
                value="${escapeHtml(field.text || "")}"
              >
            </label>
          `
          : ""
      }
      ${
        "rows" in field
          ? `
            <label>
              Rows
              <input
                type="number"
                min="2"
                max="10"
                data-action="updateField"
                data-key="rows"
                value="${field.rows || 3}"
              >
            </label>
          `
          : ""
      }
      ${
        "scale" in field
          ? `
            <label>
              Scale
              <input
                type="number"
                min="3"
                max="10"
                data-action="updateField"
                data-key="scale"
                value="${field.scale || 5}"
              >
            </label>
          `
          : ""
      }
      ${
        "options" in field
          ? `
            <label>
              Options (one per line)
              <textarea
                rows="4"
                data-action="updateField"
                data-key="options"
              >${escapeHtml(options)}</textarea>
            </label>
          `
          : ""
      }
      <label class="inline">
        <input
          type="checkbox"
          data-action="toggleField"
          data-key="required"
          ${field.required ? "checked" : ""}
        >
        Required
      </label>
      <label>
        Width
        <select data-action="updateField" data-key="width">
          ${widths
            .map(
              (width) => `
                <option value="${width}" ${
                field.width === width ? "selected" : ""
              }>${width === "full" ? "Full width" : "Half width"}</option>
              `
            )
            .join("")}
        </select>
      </label>
    </div>
  `;
};

const renderBuilderList = () =>
  state.fields
    .map((field, index) => {
      const selected = field.id === state.selectedFieldId ? "selected" : "";
      return `
        <li class="${selected}">
          <button type="button" data-action="selectField" data-id="${field.id}">
            <span class="type">${field.type}</span>
            <span class="label">${escapeHtml(field.label)}</span>
          </button>
          <div class="actions">
            <button type="button" data-action="moveField" data-direction="up" data-id="${field.id}" ${
              index === 0 ? "disabled" : ""
            }>↑</button>
            <button type="button" data-action="moveField" data-direction="down" data-id="${field.id}" ${
              index === state.fields.length - 1 ? "disabled" : ""
            }>↓</button>
            <button type="button" data-action="duplicateField" data-id="${field.id}">Duplicate</button>
            <button type="button" data-action="removeField" data-id="${field.id}">Delete</button>
          </div>
        </li>
      `;
    })
    .join("");

const renderPreview = () =>
  state.fields
    .map((field) => {
      const classes = ["form-group", field.width === "half" ? "half" : "full"]
        .filter(Boolean)
        .join(" ");
      return `
        <div class="${classes}">
          <label>
            <span>${escapeHtml(field.label)}${field.required ? " *" : ""}</span>
            ${renderFieldPreview(field)}
          </label>
        </div>
      `;
    })
    .join("");

// TODO 3: Create render function
function render() {
  const app = document.getElementById("app");
  if (!app) return;

  app.innerHTML = `
    <div class="builder-app">
      <aside class="sidebar">
        <h2>Fields</h2>
        <div class="palette">
          <select id="fieldType">
            ${Object.keys(FIELD_LIBRARY)
              .map(
                (type) => `
                  <option value="${type}" ${
                  state.currentType === type ? "selected" : ""
                }>${FIELD_LIBRARY[type].label}</option>
                `
              )
              .join("")}
          </select>
          <button type="button" data-action="addField">Add field</button>
        </div>
        <ul class="field-list">
          ${renderBuilderList() || `<li class="empty">No fields yet.</li>`}
        </ul>
        ${renderInspector()}
      </aside>

      <main class="preview">
        <header>
          <h1>Form preview</h1>
          <p>Interact with fields to test the experience.</p>
        </header>
        <form class="preview-form">
          ${renderPreview() || `<p class="empty">Select a field type to begin.</p>`}
        </form>
        <section class="schema">
          <header>
            <h2>JSON schema</h2>
            <button type="button" data-action="copySchema">Copy</button>
          </header>
          <pre>${escapeHtml(formatSchema())}</pre>
        </section>
      </main>
    </div>
  `;
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

if (appEl) {
  appEl.addEventListener("change", (event) => {
    if (event.target.matches("#fieldType")) {
      updateState({ currentType: event.target.value });
      return;
    }

    if (event.target.dataset.action === "updateField") {
      const key = event.target.dataset.key;
      const field = fieldById(state.selectedFieldId);
      if (!field) return;
      const value =
        key === "rows" || key === "scale"
          ? parseInt(event.target.value, 10) || field[key]
          : event.target.value;
      if (key === "options") {
        field.options = value
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
      } else {
        field[key] = value;
      }
      render();
      return;
    }
  });

  appEl.addEventListener("input", (event) => {
    if (event.target.dataset.action === "updateField") {
      const key = event.target.dataset.key;
      const field = fieldById(state.selectedFieldId);
      if (!field) return;
      const value = event.target.value;
      if (key === "options") {
        field.options = value
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
      } else if (key === "rows" || key === "scale") {
        field[key] = parseInt(value, 10) || field[key];
      } else {
        field[key] = value;
      }
      render();
      return;
    }

    if (event.target.dataset.fieldId) {
      const id = event.target.dataset.fieldId;
      const field = fieldById(id);
      if (!field) return;
      const value =
        field.type === "checkbox" ? event.target.checked : event.target.value;
      state.previewValues = { ...state.previewValues, [id]: value };
      return;
    }
  });

  appEl.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const action = button.dataset.action;

    if (action === "addField") {
      const field = createField(state.currentType);
      updateState({
        fields: [...state.fields, field],
        selectedFieldId: field.id,
      });
      return;
    }

    if (action === "selectField") {
      updateState({ selectedFieldId: button.dataset.id });
      return;
    }

    if (action === "moveField") {
      const { id, direction } = button.dataset;
      const index = state.fields.findIndex((field) => field.id === id);
      if (index === -1) return;
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= state.fields.length) return;
      const next = state.fields.slice();
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      updateState({ fields: next });
      return;
    }

    if (action === "duplicateField") {
      const id = button.dataset.id;
      const original = fieldById(id);
      if (!original) return;
      const clone = {
        ...JSON.parse(JSON.stringify(original)),
        id: `${original.type}-${Date.now().toString(16)}-${Math.random()
          .toString(16)
          .slice(2, 6)}`,
      };
      const index = state.fields.findIndex((field) => field.id === id);
      const next = state.fields.slice();
      next.splice(index + 1, 0, clone);
      updateState({ fields: next, selectedFieldId: clone.id });
      return;
    }

    if (action === "removeField") {
      const id = button.dataset.id;
      const next = state.fields.filter((field) => field.id !== id);
      const selected =
        state.selectedFieldId === id ? null : state.selectedFieldId;
      updateState({ fields: next, selectedFieldId: selected });
      return;
    }

    if (action === "copySchema") {
      const textarea = document.createElement("textarea");
      textarea.value = formatSchema();
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      button.textContent = "Copied!";
      setTimeout(() => {
        button.textContent = "Copy";
      }, 1200);
      return;
    }

    if (button.parentElement?.classList.contains("rating")) {
      const fieldId = button.dataset.fieldId;
      const value = Number(button.dataset.value);
      state.previewValues = { ...state.previewValues, [fieldId]: value };
      render();
    }
  });

  appEl.addEventListener("change", (event) => {
    if (event.target.dataset.action === "toggleField") {
      const key = event.target.dataset.key;
      const field = fieldById(state.selectedFieldId);
      if (!field) return;
      field[key] = event.target.checked;
      render();
    }
  });
}

// TODO 5: Initial render
render();
