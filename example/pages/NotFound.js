import { createElement } from "../../framework/index.js";

export function NotFound() {
  return createElement(
    "div",
    { class: "page not-found" },
    createElement(
      "h1",
      { class: "not-found__title" },
      "It seems that you are lost...",
    ),
  );
}
