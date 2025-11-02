// Exercise 6: Todo List Manager
// Complete the TODOs below

// TODO 1: Define your state object
const state = {
  todos: [],
  draft: "",
  filter: "all",
  editingId: null,
  editDraft: "",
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

  const filteredTodos = state.todos.filter((todo) => {
    if (state.filter === "active") return !todo.completed;
    if (state.filter === "completed") return todo.completed;
    return true;
  });

  const remaining = state.todos.filter((todo) => !todo.completed).length;

  const todosHtml = filteredTodos
    .map((todo) => {
      const isEditing = state.editingId === todo.id;
      if (isEditing) {
        return `
          <li class="todo-item editing" data-id="${todo.id}">
            <div class="todo-main">
              <input type="checkbox" class="todo-toggle" data-action="toggle" data-id="${
                todo.id
              }" ${todo.completed ? "checked" : ""}>
              <input type="text" class="edit-input" id="edit-${
                todo.id
              }" value="${escapeHtml(state.editDraft)}" placeholder="Edit todo...">
            </div>
            <div class="todo-actions">
              <button type="button" class="secondary" data-action="cancelEdit" data-id="${
                todo.id
              }">Cancel</button>
              <button type="button" data-action="saveEdit" data-id="${
                todo.id
              }">Save</button>
            </div>
          </li>
        `;
      }

      return `
        <li class="todo-item ${todo.completed ? "completed" : ""}" data-id="${
        todo.id
      }">
          <div class="todo-main">
            <input type="checkbox" class="todo-toggle" data-action="toggle" data-id="${
              todo.id
            }" ${todo.completed ? "checked" : ""}>
            <span class="todo-text">${escapeHtml(todo.text)}</span>
          </div>
          <div class="todo-actions">
            <button type="button" class="secondary" data-action="edit" data-id="${
              todo.id
            }">Edit</button>
            <button type="button" data-action="delete" data-id="${
              todo.id
            }">Delete</button>
          </div>
        </li>
      `;
    })
    .join("");

  const emptyMessage = `
    <li class="empty">
      ${
        state.todos.length === 0
          ? "No todos yet. Add your first task!"
          : "No todos match this filter."
      }
    </li>
  `;

  app.innerHTML = `
    <div class="todo-app">
      <h2>Manage Your Todos</h2>
      <form id="todoForm" class="todo-form">
        <input
          type="text"
          id="todoInput"
          placeholder="What needs to be done?"
          value="${escapeHtml(state.draft)}"
          autocomplete="off"
        >
        <button type="submit">Add Todo</button>
      </form>

      <div class="todo-controls">
        <div class="filters">
          <button type="button" data-action="filter" data-filter="all" class="${
            state.filter === "all" ? "active" : ""
          }">All</button>
          <button type="button" data-action="filter" data-filter="active" class="${
            state.filter === "active" ? "active" : ""
          }">Active</button>
          <button type="button" data-action="filter" data-filter="completed" class="${
            state.filter === "completed" ? "active" : ""
          }">Completed</button>
        </div>
        <button type="button" class="secondary" data-action="clearCompleted" ${
          state.todos.some((todo) => todo.completed) ? "" : "disabled"
        }>Clear Completed</button>
      </div>

      <ul class="todo-list">
        ${todosHtml || emptyMessage}
      </ul>

      <div class="todo-footer">
        <span>${state.todos.length} total</span>
        <span>${remaining} remaining</span>
      </div>
    </div>
  `;

  if (state.focus === "todoInput") {
    const inputEl = document.getElementById("todoInput");
    if (inputEl) {
      inputEl.focus();
      inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
    }
    state.focus = null;
  } else if (state.focus && state.focus.startsWith("edit:")) {
    const id = state.focus.split(":")[1];
    const inputEl = document.getElementById(`edit-${id}`);
    if (inputEl) {
      inputEl.focus();
      inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
    }
    state.focus = null;
  }
}

// TODO 4: Add your event listeners and logic
const appEl = document.getElementById("app");

if (appEl) {
  appEl.addEventListener("submit", (event) => {
    if (event.target.matches("#todoForm")) {
      event.preventDefault();
      const text = state.draft.trim();
      if (!text) return;
      const newTodo = {
        id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
        text,
        completed: false,
        createdAt: Date.now(),
      };
      updateState({
        todos: [...state.todos, newTodo],
        draft: "",
        focus: "todoInput",
      });
    }
  });

  appEl.addEventListener("input", (event) => {
    if (event.target.matches("#todoInput")) {
      state.draft = event.target.value;
    } else if (event.target.matches(".edit-input")) {
      state.editDraft = event.target.value;
    }
  });

  appEl.addEventListener("click", (event) => {
    const target = event.target.closest("button, input[type='checkbox']");
    if (!target) return;

    const action = target.dataset.action;
    const id = target.dataset.id;

    if (action === "filter") {
      const { filter } = target.dataset;
      if (filter && filter !== state.filter) {
        updateState({ filter });
      }
      return;
    }

    if (action === "clearCompleted") {
      if (!state.todos.some((todo) => todo.completed)) return;
      updateState({
        todos: state.todos.filter((todo) => !todo.completed),
      });
      return;
    }

    if (!id) return;

    if (action === "toggle") {
      updateState({
        todos: state.todos.map((todo) =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo
        ),
      });
      return;
    }

    if (action === "delete") {
      updateState({
        todos: state.todos.filter((todo) => todo.id !== id),
      });
      return;
    }

    if (action === "edit") {
      const todo = state.todos.find((item) => item.id === id);
      if (!todo) return;
      updateState({
        editingId: id,
        editDraft: todo.text,
        focus: `edit:${id}`,
      });
      return;
    }

    if (action === "cancelEdit") {
      updateState({
        editingId: null,
        editDraft: "",
      });
      return;
    }

    if (action === "saveEdit") {
      const nextText = state.editDraft.trim();
      if (!nextText) {
        updateState({
          todos: state.todos.filter((todo) => todo.id !== id),
          editingId: null,
          editDraft: "",
          focus: "todoInput",
        });
        return;
      }
      updateState({
        todos: state.todos.map((todo) =>
          todo.id === id ? { ...todo, text: nextText } : todo
        ),
        editingId: null,
        editDraft: "",
        focus: "todoInput",
      });
    }
  });
}

// TODO 5: Initial render
render();
