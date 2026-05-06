import { renderElement } from "./render.js";

function mount(vNode, rootElement) {
  rootElement.appendChild(renderElement(vNode));
}
