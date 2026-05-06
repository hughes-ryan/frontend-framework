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

    //TODO why does updating a todo item in project.js refresh all the other items in the list?
    // Some way of rerendering a specific component rather than the whole page (eg. Project.js on task change)

    if (vNode === null || vNode === undefined || typeof vNode === "boolean") return;
    if (typeof vNode === "string" || typeof vNode === "number") return document.createTextNode(String(vNode));
    if (typeof vNode.tag !== "string") return console.warn("Invalid vNode: missing or invalid 'tag' property", vNode);

    const { tag, props, children } = vNode;

    if (props?.lazy === true) return createLazyPlaceholder(vNode);
    if (props.lazy !== undefined && typeof props.lazy !== "boolean") console.warn(`Invalid lazy: expected boolean, got ${typeof props.lazy}`);

    const element = document.createElement(tag);

    if (props) handleProps(element, props);
    if (children) renderChildren(element, children);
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
    const documentFragment = document.createDocumentFragment();
    // for...of instead of forEach for iterable objects such as NodeLists (also ensures the order of child elements remains the same)
    for (const child of children) {
        const childElement = renderElement(child);
        if (childElement) documentFragment.appendChild(childElement);
    }
    element.appendChild(documentFragment);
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

function createLazyPlaceholder(vNode) {
    // creates and observes a DOM element that contains reference to the original vNode (for rendering)
    const domNode = document.createElement(vNode.tag);
    domNode.__vNode = {...vNode, props: {...vNode.props, lazy: false}};
    domNode.style = "opacity:0"

    // initialise observer on given root container
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // renders the element using the vNode reference
                entry.target.replaceWith(renderElement(entry.target.__vNode));
                // stop observing once rendered (cleanup)
                observer.unobserve(entry.target);
            }
        });
    });
    observer.observe(domNode);

    // observes "lazy" children of observed node
    if (vNode.children) {
        for (const child of vNode.children) {
            const childDomNode = renderElement(child);
            if (childDomNode) domNode.appendChild(childDomNode);
        }
    }
    return domNode;
}
