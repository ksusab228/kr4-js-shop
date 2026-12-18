function createCard(product) {
  const card = element("article", "", "product-card");
  const photo = element("img", "", "product-card__image");
  photo.src = "images/" + product.image + "-540.webp";
  photo.alt = product.category;
  const body = element("div", "", "product-card__body");
  const bottom = element("div", "", "product-card__bottom");
  const add = element("button", product.isAvailable ? "В корзину" : "Нет в наличии", "button");
  add.dataset.add = product.id;
  add.disabled = !product.isAvailable;
  const like = element("button", "", "heart");
  like.setAttribute("aria-label", "Избранное — " + product.title);
  function paintHeart() {
    const active = state.likes.includes(product.id);
    like.textContent = active ? "♥" : "♡";
    like.setAttribute("aria-pressed", active);
    like.classList.toggle("selected", active);
  }
  paintHeart();
  like.addEventListener("click", () => {
    if (state.likes.includes(product.id)) {
      state.likes = state.likes.filter(id => id !== product.id);
    } else {
      state.likes.push(product.id);
    }
    save();
    paintHeart();
    const counter = document.querySelector("#likes");
    if (counter) counter.textContent = state.likes.length;
    if (document.querySelector("#liked")?.checked) renderCatalog();
  });
  bottom.append(element("strong", product.price + " ₽"), add);
  body.append(element("h3", product.title), element("p", product.info));
  if (product.id <= 3) {
    const link = element("a", "Подробнее ↗");
    link.href = "product.html#" + product.image;
    body.append(link);
  }
  body.append(bottom);
  card.append(photo, element("span", product.category, "product-card__badge"), like, body);
  return card;
}

function renderCatalog() {
  const query = document.querySelector("#search").value.trim().toLowerCase();
  const category = document.querySelector("#category").value;
  const liked = document.querySelector("#liked").checked;
  const sort = document.querySelector("#sort").value;
  const list = products.filter(p =>
    p.title.toLowerCase().includes(query) &&
    (!category || p.category === category) &&
    (!liked || state.likes.includes(p.id))
  );
  // filter возвращает новый массив, поэтому исходный порядок сохранится.
  if (sort === "up") list.sort((a, b) => a.price - b.price);
  if (sort === "down") list.sort((a, b) => b.price - a.price);
  if (sort === "title") list.sort((a, b) => a.title.localeCompare(b.title, "ru"));
  document.querySelector("#found").textContent = "Найдено: " + list.length;
  document.querySelector("#likes").textContent = state.likes.length;
  document.querySelector("#empty").hidden = list.length > 0;
  document.querySelector("#results").replaceChildren(...list.map(createCard));
}

function initCatalog() {
  const popular = document.querySelector("#popular-grid");
  if (popular) popular.append(...products.slice(0, 3).map(createCard));
  const form = document.querySelector("#filters");
  if (!form) return;
  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("reset", () => setTimeout(renderCatalog, 0));
  document.querySelector("#search").addEventListener("input", renderCatalog);
  form.addEventListener("change", event => {
    if (event.target.id !== "search") renderCatalog();
  });
  renderCatalog();
}
