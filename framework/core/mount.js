import { renderElement } from "./render.js";
/**
 * A child that can be rendered by the framework.
 * @typedef {string | number | boolean | null | undefined | VNode} VNodeChild
 */

/**
 * A virtual DOM node.
 * @typedef {Object} VNode
 * @property {string} tag - HTML tag name.
 * @property {Object|null} props - Element properties/attributes.
 * @property {VNodeChild[]} children - Child nodes.
 */

/**
 * Root render function.
 * @typedef {() => VNode | string | number | null | undefined} AppRenderer
 */

/**
 * Mounts a rendered vnode into a root DOM element.
 * @param {VNode | string | number | null | undefined} vNode - Virtual node to render.
 * @param {HTMLElement} rootElement - DOM element to append the rendered node into.
 * @returns {void}
 * @throws {Error} If `vNode` is `undefined`.
 */
export function mount(vNode, rootElement) {
  if (vNode === undefined) {
    const err = new Error("mount() received undefined vnode");
    console.error(err, { vNode, rootElement });
    throw err;
  }

  const element = renderElement(vNode);
  if (element === null) {
    console.warn("mount() received invalid vnode:", vNode);
    return;
  }
  rootElement.appendChild(element);
}
