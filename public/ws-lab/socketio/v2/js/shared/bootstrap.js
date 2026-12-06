export function showError(error) {
  console.error(error);
  const element = document.getElementById("appError");
  if (element) {
    element.hidden = false;
    element.textContent = error?.message || String(error);
  }
}

export function setStatus(element, text) {
  if (element) element.textContent = text;
}
