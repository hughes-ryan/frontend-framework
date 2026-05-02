import { renderElement } from "./render.js";

export function mount(vNode, rootElement) {
  rootElement.appendChild(renderElement(vNode));
}
