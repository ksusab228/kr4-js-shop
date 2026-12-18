function initOrder() {
  const form = document.querySelector("#order");
  if (!form) return;
  const status = document.querySelector("#status");
  function check(input) {
    const value = input.value.trim();
    let error = "";
    if (!value) error = "Заполните поле";
    else if (input.name === "customer" && !/^[а-яёa-z][а-яёa-z '-]+$/i.test(value))
      error = "Введите имя буквами, минимум две буквы";
    else if (input.name === "email" && (!input.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)))
      error = "Пример почты: user@example.com";
    else if (input.name === "phone" && !/^(?:\+7|7|8)\d{10}$/.test(value.replace(/[\s()-]/g, "")))
      error = "Введите 11 цифр с 7 или 8, например +7 999 123-45-67";
    input.setAttribute("aria-invalid", Boolean(error));
    document.querySelector("#" + input.name + "-error").textContent = error;
    return !error;
  }
  form.addEventListener("input", event => {
    status.textContent = "";
    if (event.target.hasAttribute("aria-invalid")) check(event.target);
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const invalid = [...form.querySelectorAll("input")].filter(input => !check(input));
    if (invalid.length) {
      status.textContent = "Проверьте выделенные поля.";
      invalid[0].focus();
      return;
    }
    status.textContent = "Заявка подготовлена. " + (total() ? "Сумма заказа: " + total() + " ₽. " : "Запрос на консультацию без напитков. ") + "Учебная отправка, данные остались в браузере.";
    form.reset();
    form.querySelectorAll("input").forEach(input => input.removeAttribute("aria-invalid"));
    state.cart = {};
    state.discount = false;
    save();
    renderCart();
  });
}
