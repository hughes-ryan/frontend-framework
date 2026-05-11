/**
 * Creates a vNode used to render an element.
 * @param {string} tag - HTML tag for the element.
 * @param {Object} props - Properties given to the element.
 * @param children - Optional child elements
 * @returns {VNode}
 */
export function createElement(tag, props, ...children) {
  return { tag, props, children };
}
