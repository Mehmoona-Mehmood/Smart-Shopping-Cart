// ================= DATA =================
// ARRAY OF OBJECTS: the product catalog (image = path to the photo in the images folder)
const products = [
  { id: 1, name: "Wireless Earbuds", price: 7999, category: "Audio", image: "images/earbuds.png" },
  { id: 2, name: "Smart Watch", price: 15999, category: "Wearables", image: "images/watch.png" },
  { id: 3, name: "Mechanical Keyboard", price: 11499, category: "Accessories", image: "images/keyboard.png" },
  { id: 4, name: "Gaming Mouse", price: 4999, category: "Accessories", image: "images/mouse.png" },
  { id: 5, name: "Portable Speaker", price: 6499, category: "Audio", image: "images/speaker.png" },
  { id: 6, name: "Laptop Backpack", price: 5499, category: "Lifestyle", image: "images/backpack.png" },
  { id: 7, name: "Smart Bottle", price: 2999, category: "Lifestyle", image: "images/bottle.png" },
  { id: 8, name: "LED Desk Lamp", price: 3499, category: "Home", image: "images/lamp.png" },
];

// A separate array of objects: { id, name, price, quantity }
let cart = [];
let appliedCode = ""; // the promo code the user successfully applied

// OBJECT used as a lookup table: promo code -> discount percent
const PROMO_CODES = { SAVE10: 10, SAVE20: 20 };

// ================= DOM ELEMENTS =================
const productsEl = document.getElementById("products");
const searchEl = document.getElementById("search");
const cartItemsEl = document.getElementById("cart-items");
const cartCountEl = document.getElementById("cart-count");
const promoInput = document.getElementById("promo-input");
const promoMsg = document.getElementById("promo-msg");
const checkoutMsg = document.getElementById("checkout-msg");
const chipsEl = document.getElementById("chips");
let activeCategory = "All"; // which category chip is selected

// ================= PURE FUNCTIONS (parameters in, value returned) =================
// NUMBER METHODS: Number() converts, .toFixed(2) formats to 2 decimals
const formatCurrency = (num) => `Rs ${Number(num).toFixed(2)}`;

// forEach adds every line total, then the function RETURNS the sum
const calculateSubtotal = (cartItems) => {
  let total = 0;
  cartItems.forEach((item) => { total += item.price * item.quantity; });
  return total;
};

const getTotalItems = (cartItems) => {
  let count = 0;
  cartItems.forEach((item) => { count += item.quantity; });
  return count;
};

// Returns the discount AMOUNT. STRING METHODS: .trim() and .toUpperCase()
const applyDiscount = (subtotal, promoCode) => {
  const percent = PROMO_CODES[promoCode.trim().toUpperCase()] || 0;
  return (subtotal * percent) / 100;
};

// Returns the final price after discount
const calculateTotal = (cartItems, promoCode) => {
  const subtotal = calculateSubtotal(cartItems);
  return subtotal - applyDiscount(subtotal, promoCode);
};

// .filter() keeps only products whose name contains the search text
const searchProducts = (list, term) => {
  const cleanTerm = term.trim().toLowerCase();
  return list.filter((p) => p.name.toLowerCase().includes(cleanTerm));
};

// .filter() keeps only the products of the chosen category
const filterByCategory = (list, category) => {
  if (category === "All") return list;
  return list.filter((p) => p.category === category);
};

// .filter() finds the product with this id; [0] takes the first match
const getProduct = (id) => products.filter((p) => p.id === id)[0];

// VALIDATION: throws an Error for bad codes, returns the clean code otherwise
const validatePromo = (rawCode) => {
  const code = rawCode.trim().toUpperCase();
  if (code === "") throw new Error("Please type a promo code first.");
  if (PROMO_CODES[code] === undefined) throw new Error(`"${code}" is not a valid promo code.`);
  return code;
};

// ================= UI HELPERS =================
const showMessage = (el, text, kind) => { el.textContent = text; el.className = `message ${kind}`; };
const clearMessage = (el) => { el.textContent = ""; el.className = "message"; };

// ================= CART ACTIONS =================
const addToCart = (id) => {
  const { name, price } = getProduct(id); // ES6 DESTRUCTURING
  const exists = cart.filter((item) => item.id === id).length > 0;
  if (exists) {
    // .map() builds a NEW array; the matching item gets quantity + 1
    cart = cart.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item));
  } else {
    cart = [...cart, { id, name, price, quantity: 1 }]; // SPREAD: copy old items + add new one
  }
  console.log("Cart after add:", cart);
  renderCart();
};

const changeQuantity = (id, change) => {
  // .map() updates the quantity, then .filter() drops items that reach 0
  cart = cart
    .map((item) => (item.id === id ? { ...item, quantity: item.quantity + change } : item))
    .filter((item) => item.quantity > 0);
  renderCart();
};

// .filter() keeps every item EXCEPT the removed one
const removeFromCart = (id) => {
  cart = cart.filter((item) => item.id !== id);
  renderCart();
};

// ================= RENDER =================
const renderProducts = (list) => {
  productsEl.innerHTML = "";
  if (list.length === 0) {
    productsEl.innerHTML = `<p class="empty">No products match your search.</p>`;
    return;
  }
  // .forEach() draws one card per product
  list.forEach((product) => {
    const { id, name, price, category, image } = product;
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="thumb"><img src="${image}" alt="${name}"></div>
      <small>${category}</small>
      <h3>${name}</h3>
      <p class="price">${formatCurrency(price)}</p>
      <button class="add" data-id="${id}">Add to cart</button>`;
    productsEl.appendChild(card);
  });
};

const renderCart = () => {
  cartItemsEl.innerHTML = "";
  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<li class="empty-cart">Your cart is empty. Add something you like.</li>`;
  }
  // .forEach() draws one row per cart item
  cart.forEach(({ id, name, price, quantity }) => {
    const li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `
      <span class="emoji"><img src="${getProduct(id).image}" alt=""></span>
      <div><strong>${name}</strong><br><small>${formatCurrency(price)} each</small></div>
      <span class="line">${formatCurrency(price * quantity)}</span>
      <div class="qty">
        <button data-action="dec" data-id="${id}">-</button>
        <span>${quantity}</span>
        <button data-action="inc" data-id="${id}">+</button>
      </div>
      <button class="remove" data-action="remove" data-id="${id}">Remove</button>`;
    cartItemsEl.appendChild(li);
  });
  renderSummary();
};

const renderSummary = () => {
  const subtotal = calculateSubtotal(cart);
  const discount = applyDiscount(subtotal, appliedCode);
  document.getElementById("subtotal").textContent = formatCurrency(subtotal);
  document.getElementById("discount").textContent = `- ${formatCurrency(discount)}`;
  document.getElementById("discount-label").textContent = appliedCode ? `Discount (${appliedCode})` : "Discount";
  document.getElementById("total").textContent = formatCurrency(calculateTotal(cart, appliedCode));
  cartCountEl.textContent = getTotalItems(cart);
  console.log("Summary:", { subtotal, discount });
};

// ================= EVENTS =================
// Search AND category chip work together: search first, then filter by category
const showProducts = () => {
  renderProducts(filterByCategory(searchProducts(products, searchEl.value), activeCategory));
};

// .map() collects every category name, SPREAD puts "All" in front (Set removes duplicates)
const renderChips = () => {
  const categories = ["All", ...new Set(products.map((p) => p.category))];
  chipsEl.innerHTML = "";
  categories.forEach((name) => { // .forEach() draws one chip per category
    const chip = document.createElement("button");
    chip.className = name === activeCategory ? "chip active" : "chip";
    chip.textContent = name;
    chip.dataset.category = name;
    chipsEl.appendChild(chip);
  });
};

chipsEl.addEventListener("click", (event) => {
  if (!event.target.dataset.category) return;
  activeCategory = event.target.dataset.category;
  renderChips();
  showProducts();
});

searchEl.addEventListener("input", showProducts);

productsEl.addEventListener("click", (event) => {
  if (event.target.classList.contains("add")) addToCart(Number(event.target.dataset.id));
});

cartItemsEl.addEventListener("click", (event) => {
  const { action, id } = event.target.dataset; // destructuring from data-* attributes
  if (!action) return;
  const itemId = Number(id);
  if (action === "inc") changeQuantity(itemId, 1);
  if (action === "dec") changeQuantity(itemId, -1);
  if (action === "remove") removeFromCart(itemId);
});

document.getElementById("promo-btn").addEventListener("click", () => {
  try { // ERROR HANDLING: anything thrown inside lands in catch
    appliedCode = validatePromo(promoInput.value);
    showMessage(promoMsg, `Promo ${appliedCode} applied: ${PROMO_CODES[appliedCode]}% off.`, "success");
    renderSummary();
  } catch (error) {
    appliedCode = "";
    showMessage(promoMsg, error.message, "error");
    renderSummary();
  }
});
promoInput.addEventListener("input", () => clearMessage(promoMsg));

document.getElementById("checkout-btn").addEventListener("click", () => {
  try {
    if (cart.length === 0) throw new Error("Your cart is empty. Add a product before checkout.");
    const paid = formatCurrency(calculateTotal(cart, appliedCode));
    cart = [];            // clear the cart
    appliedCode = "";
    promoInput.value = "";
    clearMessage(promoMsg);
    renderCart();
    showMessage(checkoutMsg, `Order placed! You paid ${paid}. Thank you.`, "success");
  } catch (error) {
    showMessage(checkoutMsg, error.message, "error");
  }
});

// ================= START =================
renderChips();
showProducts();
renderCart();
