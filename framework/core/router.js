import {createElement, rerender} from "../index.js";

let routes = null;
let NotFoundComponent = null;
let beforeNavigate = null;

/**
 * Initialises the router with the user's routes and mounts them to the DOM.
 * @param {Object} userRoutes - Routes defined by the user (e.g., {"/": Home}).
 * @param {Object} [options] - Optional configuration.
 * @param {Function} [options.notFoundComponent] - Custom NotFound component.
 * @param {Function} [options.beforeNavigate] - Hook to run before navigation.
 */
export function initRouter(userRoutes, options = {}) {
    routes = userRoutes;
    NotFoundComponent = options.notFoundComponent || (() => createElement("div", null, "Not Found"));
    beforeNavigate = options.beforeNavigate;
}


/**
 * Renders the current route based on globalThis.location.pathname.
 * @returns {Promise<Node>} - The rendered route component.
 */
export function resolveRoute(path = globalThis.location.pathname) {
    // References
    let Component = null;
    let props = {};

    // Exact match
    if (routes[path]) {
        Component = routes[path];
    } else {
        // dynamic match
        for (const [pattern, component] of Object.entries(routes)) {
            const match = matchPathPattern(path, pattern);
            if (match) {
                Component = component;
                props = match.params;
                break;
            }
        }
        // NotFound fallback
        if (!Component) {
            return NotFoundComponent(props);
        }
    }
    return Component(props);
}

/**
 * Navigates to a new path.
 * @param {string} path - The path to navigate to.
 */
export function navigate(path) {
    if (beforeNavigate && beforeNavigate(path) === false) return;
    globalThis.history.pushState({}, "", path);
    rerender();
}


/**
 * Matches a path to a route pattern (e.g., "/project/:id").
 * @private
 */
function matchPathPattern(path, pathPattern) {
    const pathPatternParts = pathPattern.split("/");
    const pathParts = path.split("/");
    if (pathPatternParts.length !== pathParts.length) return null;
    const params = {};

    for (let i = 0; i < pathParts.length; i++) {
        if (pathPatternParts[i].startsWith(":")) {
            params[pathPatternParts[i].substring(1)] = pathParts[i];
        } else if (pathParts[i] !== pathPatternParts[i]) return;
    }
    return {params};
}