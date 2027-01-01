export function notify(message, type = "info") {
  if (typeof window === "undefined" || !message) return;
  window.dispatchEvent(new CustomEvent("porkalam:notification", {
    detail: { message: String(message), type }
  }));
}
