import { mount } from "./mount.js";
import { setRenderContext, rerender } from "./render.js";

export function init(App, rootElement) {
  setRenderContext(App, rootElement);
  mount(App(), rootElement);
  window.addEventListener("popstate", () => rerender());

  const eventTypes = ["click", "input", "change", "submit"];
  for (const eventType of eventTypes) {
    rootElement.addEventListener(eventType, (e) => {
      const type = e.type;
      let el = e.target;
      while (el) {
        if (el.__handler && el.__handler[type]) {
          el.__handler[type](e);
          return;
        }
        el = el.parentElement;
      }
    });
  }
}
