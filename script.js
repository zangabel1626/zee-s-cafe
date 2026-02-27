const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav-links");

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", isOpen);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

const WHATSAPP_NUMBER = "971502426251";

const cartItems = document.querySelector("#cartItems");
const cartTotal = document.querySelector("#cartTotal");
const cartCount = document.querySelector("#cartCount");
const checkoutForm = document.querySelector("#checkoutForm");
const checkoutButton = document.querySelector("#checkoutButton");
const formError = document.querySelector("#formError");

const cart = new Map();

const formatAed = (fils) => {
  const value = (Number(fils) / 100).toFixed(2);
  return value.endsWith(".00") ? `AED ${value.slice(0, -3)}` : `AED ${value}`;
};

const getMenuItems = () => {
  return Array.from(document.querySelectorAll(".menu-item")).map((item) => ({
    id: item.dataset.id,
    name: item.dataset.name,
    price_fils: Number(item.dataset.price || 0)
  }));
};

const menuIndex = () => {
  const index = {};
  getMenuItems().forEach((item) => {
    index[item.id] = item;
  });
  return index;
};

const addToCart = (id) => {
  const count = cart.get(id) || 0;
  cart.set(id, count + 1);
  renderCart();
};

const updateCartItem = (id, delta) => {
  if (!cart.has(id)) return;
  const next = (cart.get(id) || 0) + delta;
  if (next <= 0) {
    cart.delete(id);
  } else {
    cart.set(id, next);
  }
  renderCart();
};

const getCartSummary = () => {
  const index = menuIndex();
  let totalFils = 0;
  let totalItems = 0;
  const lines = [];

  for (const [id, quantity] of cart.entries()) {
    const item = index[id];
    if (!item) continue;
    totalItems += quantity;
    const lineTotal = item.price_fils * quantity;
    totalFils += lineTotal;
    lines.push(`- ${item.name} x${quantity} = ${formatAed(lineTotal)}`);
  }

  return { totalFils, totalItems, lines };
};

const renderCart = () => {
  if (!cartItems || !cartTotal || !cartCount) return;

  if (cart.size === 0) {
    cartItems.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    cartTotal.textContent = "AED 0";
    cartCount.textContent = "0 items";
    return;
  }

  const index = menuIndex();
  const { totalFils, totalItems } = getCartSummary();

  const itemsHtml = Array.from(cart.entries())
    .map(([id, quantity]) => {
      const item = index[id];
      if (!item) return "";
      return `
        <div class="cart-item">
          <div>
            <span class="cart-item-name">${item.name}</span>
            <span class="cart-item-meta">${formatAed(item.price_fils)} each</span>
          </div>
          <div class="cart-qty">
            <button class="qty-btn" data-action="dec" data-id="${id}" aria-label="Decrease quantity">-</button>
            <span>${quantity}</span>
            <button class="qty-btn" data-action="inc" data-id="${id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
      `;
    })
    .join("");

  cartItems.innerHTML = itemsHtml;
  cartTotal.textContent = formatAed(totalFils);
  cartCount.textContent = `${totalItems} ${totalItems === 1 ? "item" : "items"}`;
};

const bindMenuButtons = () => {
  document.querySelectorAll(".add-btn").forEach((button) => {
    const parent = button.closest(".menu-item");
    if (!parent) return;
    button.addEventListener("click", () => addToCart(parent.dataset.id));
  });
};

if (cartItems) {
  cartItems.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = button.dataset.id;
    const action = button.dataset.action;
    if (action === "inc") {
      updateCartItem(id, 1);
    }
    if (action === "dec") {
      updateCartItem(id, -1);
    }
  });
}

if (checkoutForm) {
  checkoutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (formError) formError.textContent = "";

    const { totalFils, lines } = getCartSummary();

    if (totalFils === 0) {
      if (formError) formError.textContent = "Your cart is empty.";
      return;
    }

    const formData = new FormData(checkoutForm);
    const name = String(formData.get("name") || "").trim();
    const phone = String(formData.get("phone") || "").trim();

    if (!name || !phone) {
      if (formError) formError.textContent = "Please add your name and phone.";
      return;
    }

    const messageLines = [
      "New order - Zee's Cafe",
      `Name: ${name}`,
      `Phone: ${phone}`,
      "Items:",
      ...lines,
      `Total: ${formatAed(totalFils)}`,
      "Pickup: In-store"
    ];

    const message = encodeURIComponent(messageLines.join("\n"));
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;

    if (checkoutButton) {
      checkoutButton.disabled = true;
      checkoutButton.textContent = "Opening WhatsApp...";
    }

    window.open(url, "_blank");

    setTimeout(() => {
      if (checkoutButton) {
        checkoutButton.disabled = false;
        checkoutButton.textContent = "Send order on WhatsApp";
      }
    }, 1000);
  });
}

bindMenuButtons();
renderCart();
