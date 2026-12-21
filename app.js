"use strict";

/*
  NIKA MARKET — FRONTEND STARTER
  Product data is sample data for the first development stage.
  Prices are stored in MWK. Live multi-currency conversion will be
  connected to a trusted exchange-rate source in a later stage.
*/

const products = [
  { id: 1, name: "Wireless Headphones", category: "Electronics", price: 48500, tag: "POPULAR", symbol: "♫", color: "#e5e9e1" },
  { id: 2, name: "Everyday Backpack", category: "Fashion", price: 32000, tag: "NEW FIND", symbol: "▱", color: "#eee4d9" },
  { id: 3, name: "Ceramic Table Set", category: "Home", price: 27500, tag: "HOME PICK", symbol: "◉", color: "#e8e5dc" },
  { id: 4, name: "Classic Wristwatch", category: "Fashion", price: 56000, tag: "POPULAR", symbol: "◷", color: "#e4e9e5" },
  { id: 5, name: "Desk Lamp", category: "Home", price: 19500, tag: "GOOD FIND", symbol: "◐", color: "#eee9dc" },
  { id: 6, name: "Smart Speaker", category: "Electronics", price: 68000, tag: "FEATURED", symbol: "◖", color: "#e2e8e8" },
  { id: 7, name: "Daily Care Set", category: "Beauty", price: 24000, tag: "NEW FIND", symbol: "✿", color: "#f0e5e5" },
  { id: 8, name: "Travel Bottle", category: "Home", price: 12500, tag: "ESSENTIAL", symbol: "♧", color: "#e4ebe5" }
];

let cart = [];
let activeCategory = "All";
let searchTerm = "";

const productGrid = document.getElementById("productGrid");
const cartCount = document.getElementById("cartCount");
const cartPanel = document.getElementById("cartPanel");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const scrim = document.getElementById("scrim");
const toast = document.getElementById("toast");

function money(amount) {
  // Until live exchange rates are connected, show the actual base currency only.
  return new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 0
  }).format(amount);
}

function renderProducts() {
  const filtered = products.filter(product => {
    const categoryMatch = activeCategory === "All" || product.category === activeCategory;
    const textMatch = `${product.name} ${product.category}`.toLowerCase().includes(searchTerm);
    return categoryMatch && textMatch;
  });

  productGrid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-visual" style="background:${product.color}">
        <span class="product-tag">${product.tag}</span>
        <span class="product-placeholder" aria-hidden="true">${product.symbol}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3><a href="product-details.html?id=${product.id}">${product.name}</a></h3>
        <div class="product-bottom">
          <span class="product-price">${money(product.price)}</span>
          <button class="add-button" type="button" data-add="${product.id}">Add to cart +</button>
        </div>
      </div>
    </article>
  `).join("");

  document.getElementById("resultCount").textContent =
    `Showing ${filtered.length} product${filtered.length === 1 ? "" : "s"}`;
  document.getElementById("emptyState").hidden = filtered.length !== 0;
}

function addToCart(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) return;
  const existing = cart.find(item => item.id === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ ...product, quantity: 1 });
  renderCart();
  showToast(`${product.name} added to your cart`);
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  renderCart();
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartCount.textContent = count;
  cartTotal.textContent = money(total);

  if (!cart.length) {
    cartItems.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-line">
      <div><strong>${item.name}</strong><small>${item.quantity} × ${money(item.price)}</small></div>
      <div><strong>${money(item.price * item.quantity)}</strong><br>
      <button type="button" data-remove="${item.id}">Remove</button></div>
    </div>
  `).join("");
}

function openCart() {
  cartPanel.classList.add("open");
  scrim.classList.add("show");
  cartPanel.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartPanel.classList.remove("open");
  scrim.classList.remove("show");
  cartPanel.setAttribute("aria-hidden", "true");
}

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

document.getElementById("categoryGrid").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".category-card").forEach(card => {
    card.classList.toggle("selected", card === button);
  });
  renderProducts();
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
});

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if (button) removeFromCart(Number(button.dataset.remove));
});

document.getElementById("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  searchTerm = document.getElementById("searchInput").value.trim().toLowerCase();
  renderProducts();
  document.getElementById("products").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("searchInput").addEventListener("input", event => {
  searchTerm = event.target.value.trim().toLowerCase();
  renderProducts();
});

document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
scrim.addEventListener("click", closeCart);
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeCart();
});

// Currency selector is shown now; real conversion is enabled after live rates are integrated.
document.getElementById("currencySelect").addEventListener("change", event => {
  if (event.target.value !== "MWK") {
    showToast("Live currency conversion will be connected in the next stage.");
    event.target.value = "MWK";
  }
});

document.getElementById("year").textContent = new Date().getFullYear();
renderProducts();
renderCart();
