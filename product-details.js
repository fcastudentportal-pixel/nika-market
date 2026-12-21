"use strict";

const catalogue = [
  {id:1,name:"Wireless Headphones",category:"Electronics",price:48500,symbol:"♫",description:"Enjoy your favourite audio with this everyday wireless headphone sample listing. Product specifications and images can be updated when the live catalogue is connected."},
  {id:2,name:"Everyday Backpack",category:"Fashion",price:32000,symbol:"▱",description:"A versatile everyday backpack sample listing. Add real materials, dimensions, colours and stock information when publishing this product."},
  {id:3,name:"Ceramic Table Set",category:"Home",price:27500,symbol:"◉",description:"A simple home and dining sample listing. Product contents and care instructions can be added in the product manager."},
  {id:4,name:"Classic Wristwatch",category:"Fashion",price:56000,symbol:"◷",description:"A classic-style wristwatch sample listing. Confirm product details and availability before accepting customer orders."},
  {id:5,name:"Desk Lamp",category:"Home",price:19500,symbol:"◐",description:"A desk lamp sample listing for home and workspace use. Technical details will be supplied with real inventory."},
  {id:6,name:"Smart Speaker",category:"Electronics",price:68000,symbol:"◖",description:"A smart speaker sample listing. Add verified compatibility, connectivity and warranty information before sale."},
  {id:7,name:"Daily Care Set",category:"Beauty",price:24000,symbol:"✿",description:"A personal-care sample listing. Replace this text with the manufacturer's verified ingredients and product information."},
  {id:8,name:"Travel Bottle",category:"Home",price:12500,symbol:"♧",description:"A reusable travel bottle sample listing. Add verified capacity, material and care details when the product is created."}
];

const money = amount => new Intl.NumberFormat("en-MW", {
  style:"currency", currency:"MWK", maximumFractionDigits:0
}).format(amount);

const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));
const product = catalogue.find(item => item.id === id);
const container = document.getElementById("productDetail");
document.getElementById("year").textContent = new Date().getFullYear();

if (!product) {
  container.innerHTML = `<div><h1>Product not found</h1><p class="detail-description">This product link may be invalid. Return to the catalogue to choose another item.</p><a class="primary-button" href="index.html#products">Back to products</a></div>`;
} else {
  container.innerHTML = `
    <div class="detail-visual" aria-hidden="true">${product.symbol}</div>
    <div class="detail-copy">
      <span class="product-category">${product.category}</span>
      <h1>${product.name}</h1>
      <p class="detail-price">${money(product.price)}</p>
      <p class="detail-description">${product.description}</p>
      <p class="detail-description"><strong>Availability:</strong> Sample listing — stock confirmation will be added with the database.</p>
      <div class="detail-actions">
        <input id="quantity" type="number" min="1" max="20" value="1" aria-label="Quantity">
        <button class="primary-button" id="addDetailToCart" type="button">Add to cart</button>
      </div>
      <a class="detail-back" href="index.html#products">← Back to all products</a>
    </div>`;
  document.getElementById("addDetailToCart").addEventListener("click", () => {
    const quantity = Math.max(1, Math.min(20, Number(document.getElementById("quantity").value) || 1));
    const existingCart = JSON.parse(localStorage.getItem("nikaCart") || "[]");
    const existing = existingCart.find(item => item.id === product.id);
    if (existing) existing.quantity += quantity;
    else existingCart.push({...product, quantity});
    localStorage.setItem("nikaCart", JSON.stringify(existingCart));
    alert(`${quantity} × ${product.name} added to your saved demo cart. Cart syncing across pages will be completed in the next stage.`);
  });
}
