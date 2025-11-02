// Exercise 5: User Profile Form
// Follow the TODOs below to complete this exercise

// TODO 1: Create a state object with form fields and validation state
// HINT: Include username, email, age (all empty strings), errors (empty object), isValid (false)
const state = {
  // Your code here
  username: "",
  email: "",
  age: "",
  errors: {},
  isValid: false,
};

const touched = new Set();
const allFilled = (s) =>
  s.username.trim() !== "" &&
  s.email.trim() !== "" &&
  String(s.age).trim() !== "";

// TODO 2: Create an updateState function
function updateState(changes) {
  // Your code here
  Object.assign(state, changes);
  render();
}

// TODO 3: Create a validate function that returns an errors object
// HINT: Check each field and add error messages to errors object if invalid
// Return the errors object
function validate(nextState = state) {
  const errors = {};

  const username = nextState.username.trim();
  const email = nextState.email.trim();
  const ageStr = String(nextState.age).trim();
  // Validate username (at least 3 characters)
  // Your code here
  if (username && username.length < 3) {
    errors.username = "Username must be at least 3 characters";
  }

  // Validate email (must contain @)
  // Your code here
  if (email && !/^[^@]+@[^@]+$/.test(email)) {
    errors.email = "Please enter a valid email";
  }

  // Validate age (between 13 and 120)
  // Your code here
  if (ageStr) {
    const n = Number(ageStr);
    if (!Number.isFinite(n) || n < 13 || n > 120) {
      errors.age = "Age must be between 13 and 120";
    }
  }

  return errors;
}
const usernameInput = document.getElementById("usernameInput");
const emailInput = document.getElementById("emailInput");
const ageInput = document.getElementById("ageInput");
const usernameErrorEl = document.getElementById("usernameError");
const emailErrorEl = document.getElementById("emailError");
const ageErrorEl = document.getElementById("ageError");
const displayEl = document.getElementById("display");
// TODO 4: Create a render function
// HINT:
// - Update each input's value from state
// - Display errors for each field
// - Add 'invalid' or 'valid' class to inputs
// - Show success message if isValid is true
// - Show profile summary if valid
function render() {
  // Update input values
  // Your code here
  usernameInput.value = state.username;
  emailInput.value = state.email;
  ageInput.value = state.age;
  // Display errors
  // Your code here
  const showUserErr = touched.has("username") || state.username.trim() !== "";
  const showEmailErr = touched.has("email") || state.email.trim() !== "";
  const showAgeErr = touched.has("age") || String(state.age).trim() !== "";

  usernameErrorEl.textContent =
    showUserErr && state.errors.username ? state.errors.username : "";
  emailErrorEl.textContent =
    showEmailErr && state.errors.email ? state.errors.email : "";
  ageErrorEl.textContent =
    showAgeErr && state.errors.age ? state.errors.age : "";
  // Update input classes (invalid/valid)
  // Your code here
  const setValidityClass = (inputEl, field, showErr) => {
    inputEl.classList.remove("valid", "invalid");
    if (!showErr) return;
    if (state.errors[field]) inputEl.classList.add("invalid");
    else inputEl.classList.add("valid");
  };

  setValidityClass(usernameInput, "username", showUserErr);
  setValidityClass(emailInput, "email", showEmailErr);
  setValidityClass(ageInput, "age", showAgeErr);
  // Display validation status
  // Your code here
  if (state.isValid) {
    displayEl.innerHTML = `
      <div class="success">Profile is valid!</div>
      <div class="profile-summary">
        <h3>Profile Summary</h3>
        <ul>
          <li><strong>Username:</strong> ${state.username.trim()}</li>
          <li><strong>Email:</strong> ${state.email.trim()}</li>
          <li><strong>Age:</strong> ${String(state.age).trim()}</li>
        </ul>
      </div>
    `;
  } else {
    displayEl.innerHTML = `<div class="status">Please complete the form. Errors will show as you type.</div>`;
  }
}

// TODO 5: Add event listeners to all input fields
// HINT: For each input change:
// - Get the new value
// - Run validation
// - Check if valid (no errors)
// - Update state with new value, errors, and isValid

// Username input
// Your code here
usernameInput.addEventListener("input", (e) => {
  touched.add("username");
  const next = { ...state, username: e.target.value };
  const errors = validate(next);
  const isValid = Object.keys(errors).length === 0 && allFilled(next);
  updateState({ username: next.username, errors, isValid });
});

// Email input
// Your code here
emailInput.addEventListener("input", (e) => {
  touched.add("email");
  const next = { ...state, email: e.target.value };
  const errors = validate(next);
  const isValid = Object.keys(errors).length === 0 && allFilled(next);
  updateState({ email: next.email, errors, isValid });
});

// Age input
// Your code here
ageInput.addEventListener("input", (e) => {
  touched.add("age");
  const next = { ...state, age: e.target.value };
  const errors = validate(next);
  const isValid = Object.keys(errors).length === 0 && allFilled(next);
  updateState({ age: next.age, errors, isValid });
});

// TODO 6: Call render() initially
// Your code here
render();
