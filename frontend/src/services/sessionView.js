// Non-secret, in-memory label only. A valid server-side cookie is always required.
let view = "";
export function getView() { return view; }
export function setView(next) { view = next || ""; }

export function checkSessionError(requestView, status, data) {
  if (requestView !== view) return;
  if (status === 409 && data?.code === "SESSION_CHANGED") {
    window.dispatchEvent(new Event("aviora:changed"));
  } else if (status === 401 && requestView) {
    window.dispatchEvent(new Event("aviora:expired"));
  }
}