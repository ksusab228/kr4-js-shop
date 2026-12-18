function initModal() {
  const dialog = document.querySelector("#hours");
  const button = document.querySelector("#contact-info");
  if (button && dialog) button.addEventListener("click", () => dialog.showModal());
}
