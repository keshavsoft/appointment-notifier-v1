export const $ = (id) => document.getElementById(id);

export function setText(id, value) {
  $(id).textContent = value;
}

export function formatJson(value) {
  return JSON.stringify(value, null, 2);
}
