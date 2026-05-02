import { rerender } from "../index.js";

export function navigate(path) {
  history.pushState({}, "", path);
  rerender();
}
