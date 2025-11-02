// Exercise 1: Color Picker
// Follow the TODOs below to complete this exercise

// TODO 1: Create a state object with a 'color' property
// HINT: Start with a default color like 'lightblue'
const state = {
  // Your code here
  color: "lightblue",
};

// TODO 2: Create an updateState function
// HINT: It should take an object with changes, merge them into state, and call render()
function updateState(changes) {
  // Your code here
  Object.assign(state, changes);
  render();
}

// TODO 3: Create a render function
// HINT:
// - Update the #display element to show the current color name
// - Change the body background color to match state.color
function render() {
  // Your code here
  const display = document.getElementById("display");
  display.textContent = `Current Color: ${state.color}`;
  document.body.style.backgroundColor = state.color;
}

// TODO 4: Add event listeners for all color buttons
// HINT: Get each button by ID and add a click listener that calls updateState()

// Red button
// Your code here
document
  .getElementById("redBtn")
  .addEventListener("click", () => updateState({ color: "red" }));

// Green button
// Your code here
document
  .getElementById("greenBtn")
  .addEventListener("click", () => updateState({ color: "green" }));

// Blue button
// Your code here
document
  .getElementById("blueBtn")
  .addEventListener("click", () => updateState({ color: "blue" }));

// Yellow button
// Your code here
document
  .getElementById("yellowBtn")
  .addEventListener("click", () => updateState({ color: "yellow" }));

// TODO 5: Call render() once to display the initial state
// Your code here
render();
