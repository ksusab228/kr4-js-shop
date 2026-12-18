function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

let timer;
function notify(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => toast.textContent = "", 2200);
}

initCart();
initCatalog();
initModal();
initOrder();

