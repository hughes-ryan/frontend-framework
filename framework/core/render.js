import {mount} from "./mount.js";

let savedApp = null;
let savedRoot = null;

export function setRenderContext(app, root) {
    savedApp = app;
    savedRoot = root;
}

export function rerender() {
    savedRoot.innerHTML = "";
    mount(savedApp(), savedRoot);
}

export function renderElement(vNode) {
    if (vNode === null || vNode === undefined || typeof vNode === "boolean") return;
    if (typeof vNode === "string") return document.createTextNode(vNode);
    if (typeof vNode === "number") return document.createTextNode(vNode.toString());

    const element = document.createElement(vNode.tag);

    if (vNode.props) {
        Object.entries(vNode.props).forEach(([key, value]) => {
            if (key.startsWith("on")) {
                if (typeof value !== "function") return;
                const eventType = key.substring(2).toLowerCase();
                const optionsKey = `${key}Options`
                const options = vNode.props[optionsKey] || {};

                if (vNode.props.delegate === true) {
                    if (!element.__delegatedHandlers) element.__delegatedHandlers = {};
                    element.__delegatedHandlers[eventType] = {handler: value, options};
                } else {
                    element.addEventListener(eventType, (e) => {
                        if (options.preventDefault) e.preventDefault();
                        if (options.stopPropagation) e.stopPropagation();
                        value(e);
                    });
                }
            } else {
                element.setAttribute(key, value);
            }
        });
    }
    vNode.children.forEach((child) => {
        const childElement = renderElement(child);
        if (childElement === undefined) return;
        element.appendChild(childElement);
    });
    return element;
}
