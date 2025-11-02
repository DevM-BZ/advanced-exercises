// Exercise 4: Shopping Cart
// Follow the TODOs below to complete this exercise

// TODO 1: Create a state object with 'items' array
// HINT: Start with an empty array
const state = {
  // Your code here
  items: [],
};

// TODO 2: Create an updateState function
function updateState(changes) {
  // Your code here
  Object.assign(state, changes);
  render();
}

// TODO 3: Create a render function
// HINT: You need to:
// - Check if cart is empty and show a message
// - Map through items and create HTML for each
// - Calculate total using reduce()
// - Display total with 2 decimal places
function render() {
  // Calculate total
  // Your code here
  const displayEl = document.getElementById("display");

  const total = state.items.reduce((sum, item) => sum + item.price, 0);
  // Create HTML for items
  // Your code here
  if (state.items.length === 0) {
    displayEl.innerHTML = `
      <div class="cart">
        <p class="empty">Your cart is empty.</p>
        <p class="total"><strong>Total:</strong> $0.00</p>
      </div>
    `;
    return;
  }
  // Update display
  // Your code here
  const itemsHtml = state.items
    .map(
      (item) => `
        <li class="cart-item">
          <span class="item-name">${item.name}</span>
          <span class="item-price">$${item.price.toFixed(2)}</span>
          <button class="remove-btn" data-id="${item.id}">Remove</button>
        </li>
      `
    )
    .join("");

  displayEl.innerHTML = `
    <div class="cart">
      <ul class="cart-list">
        ${itemsHtml}
      </ul>
      <p class="total"><strong>Total:</strong> $${total.toFixed(2)}</p>
    </div>
  `;
}

// TODO 4: Add event listeners to product buttons
// HINT: Loop through all .product-btn elements
// For each button, get data-name and data-price attributes
// Create item object with: { id: Date.now(), name, price: parseFloat(price) }
// Add to cart: updateState({ items: [...state.items, newItem] })
// Your code here

document.querySelectorAll(".product-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const { name, price } = btn.dataset;
    const newItem = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      name,
      price: parseFloat(price),
    };
    updateState({ items: [...state.items, newItem] });
  });
});

// TODO 5: Add event listener for remove buttons (event delegation)
// HINT: Add listener to #display, check if clicked element has 'remove-btn' class
// Get the item id from data-id attribute
// Remove item: updateState({ items: state.items.filter(item => item.id !== id) })
// Your code here
document.getElementById("display").addEventListener("click", (e) => {
  if (e.target.classList.contains("remove-btn")) {
    const id = e.target.getAttribute("data-id");
    updateState({ items: state.items.filter((item) => item.id !== id) });
  }
});

// TODO 6: Call render() initially
// Your code here
render();
