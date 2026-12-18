const key = "coffeeOK.kr4";
function loadState() {
  const clean = { cart: {}, likes: [], discount: false };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const p of products) {
      const n = saved?.cart?.[p.id];
      if (p.isAvailable && Number.isInteger(n) && n > 0 && n <= 99) clean.cart[p.id] = n;
      if (Array.isArray(saved?.likes) && saved.likes.includes(p.id)) clean.likes.push(p.id);
    }
    clean.discount = saved?.discount === true && Object.keys(clean.cart).length > 0;
  } catch {
    // При недоступном хранилище начинаем с пустой корзины.
  }
  return clean;
}
let state = loadState();

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    notify("Браузер не разрешил сохранить изменения.");
  }
}

function total() {
  const sum = products.reduce((sum, p) => sum + p.price * (state.cart[p.id] || 0), 0);
  return state.discount ? Math.round(sum * 0.9) : sum;
}

function renderCart() {
  const count = Object.values(state.cart).reduce((sum, n) => sum + n, 0);
  document.querySelectorAll("[data-count]").forEach(node => node.textContent = count);
  const items = document.querySelector("#items");
  if (!items) return;
  items.replaceChildren();
  const promo = document.querySelector("#promo");
  if (!count) items.append(element("p", "Корзина пуста. Выберите напитки в каталоге."));
  for (const p of products) {
    const n = state.cart[p.id];
    if (!n) continue;
    const row = element("div", "", "cart-row");
    row.append(element("strong", p.title), element("span", n + " × " + p.price + " ₽"));
    if (promo) {
      for (const [label, value] of [["−", n - 1], ["+", n + 1], ["Удалить", 0]]) {
        const button = element("button", label, "step");
        button.setAttribute("aria-label", label + " " + p.title);
        button.disabled = value > 99;
        button.addEventListener("click", () => changeQuantity(p, value));
        row.append(button);
      }
    }
    items.append(row);
  }
  document.querySelector("#total").textContent = (state.discount ? "Со скидкой 10 %: " : "Итого: ") + total() + " ₽";
  if (promo) {
    promo.hidden = !count;
    document.querySelector("#checkout").hidden = !count;
  }
}

function changeQuantity(product, n) {
  if (n > 99) return notify("Максимум 99 порций одного напитка.");
  if (n) state.cart[product.id] = n;
  else delete state.cart[product.id];
  if (!Object.keys(state.cart).length) state.discount = false;
  save();
  renderCart();
}

function initCart() {
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-add]");
    if (!button) return;
    const p = products.find(item => item.id === Number(button.dataset.add));
    if (!p?.isAvailable) return;
    notify(p.title + " — добавлено в корзину");
    changeQuantity(p, (state.cart[p.id] || 0) + 1);
  });
  document.querySelector("#promo")?.addEventListener("submit", event => {
    event.preventDefault();
    const valid = document.querySelector("#code").value.trim().toUpperCase() === "COFFEE10";
    document.querySelector("#promo-message").textContent = valid ? "Скидка применена" : "Промокод не найден";
    if (valid) {
      state.discount = true;
      save();
      renderCart();
    }
  });
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    state = loadState();
    renderCart();
    if (document.querySelector("#filters")) renderCatalog();
    document.querySelector("#popular-grid")?.replaceChildren(...products.slice(0, 3).map(createCard));
  });
  renderCart();
}
