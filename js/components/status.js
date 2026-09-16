export function setStatus(elementId, message, style) {
  const element = document.getElementById(elementId);

  if (!element) return;

  element.textContent = message;
  element.className = `mt-4 rounded-xl px-4 py-3 text-sm ${style}`;
}
