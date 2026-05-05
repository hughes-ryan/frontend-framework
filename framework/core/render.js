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

    // cached vNode properties to avoid recalling each time (e.g., vNode.props)
    const { tag, props, children } = vNode;
    const element = document.createElement(tag);

    if (props) {
        handleProps(element, props);
    }

    if (children) {
        renderChildren(element, children);
    }

    return element;
}

function handleProps(element, props) {
    // for...in instead of forEach to not create intermediate arrays and functions
    for (const key in props) {
        const value = props[key];
        if (key.startsWith("on")) {
            if (typeof value !== "function") continue;
            attachEventListener(element, props, key, value);
            continue;
        }
        element.setAttribute(key, value);
    }
}

function renderChildren(element, children) {
    // for...of instead of forEach for iterable objects such as NodeLists (also ensures the order of child elements remains the same)
    for (const child of children) {
        const childElement = renderElement(child);
        if (childElement === undefined) continue;
        element.appendChild(childElement);
    }
}

// WeakMap to associate handlers with elements without polluting the DOM (Prevents memory leaks and automatically removes unreferenced keys)
export const delegatedHandlersMap = new WeakMap();
function attachEventListener(element, props, key, value) {
    const eventType = key.substring(2).toLowerCase();
    const optionsKey = `${key}Options`
    const options = props[optionsKey] || {};

    //Options validation
    if (props[optionsKey] !== undefined && typeof options !== "object") {
        console.warn(
            `Invalid ${optionsKey}: Expected an object, got ${typeof options}.` +
            "Example: { preventDefault: true, stopPropagation: false }"
        );
    }
    if (options.preventDefault !== undefined && typeof options.preventDefault !== "boolean") {
        console.warn(`${optionsKey}.preventDefault must be a boolean. Got ${typeof options.preventDefault}.`);
    }
    if (options.stopPropagation !== undefined && typeof options.stopPropagation !== "boolean") {
        console.warn(`${optionsKey}.stopPropagation must be a boolean. Got ${typeof options.stopPropagation}.`);
    }

    // Attach Listener to parent (optional) (handled in init.js)
    if (props.delegate === true) {
        if (!delegatedHandlersMap.has(element)) delegatedHandlersMap.set(element, {});
        const handlers = delegatedHandlersMap.get(element);
        handlers[eventType] = {handler: value, options};
    }
    // Attach Listener to current element (default)
    else {
        element.addEventListener(eventType, (e) => {
            if (options.preventDefault) e.preventDefault();
            if (options.stopPropagation) e.stopPropagation();
            value(e);
        });
    }
}
