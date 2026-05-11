import { setRenderContext, rerender, delegatedHandlersMap } from "./render.js";
import { initRouter } from "./router.js";
/**
 * Initialises the framework, sets up rendering, routing, browser navigation & delegated DOM event listeners.
 * @param {Function} App - Root render function that returns a vNode.
 * @param {HTMLElement} rootElement - DOM element to mount the app into.
 * @param {Object} [options={}] - Optional framework configuration.
 * @param {Object<string, Function>} [options.routes] - Route map, e.g. {"/": Home, "/project/:id": Project}
 * @param {Function} [options.routesOptions.notFoundComponent] - Component rendered when no route matches.
 * @param {Function} [options.routesOptions.beforeNavigate] - Hook called before navigation; return false to cancel.
 * @return {Promise<void>}
 */
export async function init(App, rootElement, options = {}) {
    setRenderContext(App, rootElement);

    if (options.routes) {
        initRouter(options.routes, options.routesOptions);
    }

    rerender();

    globalThis.addEventListener("popstate", async () => {
        rerender();
    });

    const eventTypes = ["click", "input", "change", "submit"];
    for (const eventType of eventTypes) {
        rootElement.addEventListener(eventType, (e) => {
            let element = e.target;
            while (element && element !== rootElement) {
                if (delegatedHandlersMap.has(element)) {
                    const handlers = delegatedHandlersMap.get(element);
                    if (handlers[eventType]) {
                        const {handler, options} = handlers[eventType];
                        if (options.preventDefault) e.preventDefault();
                        if (options.stopPropagation) e.stopPropagation();
                        handler(e);
                        return;
                    }
                }
                element = element.parentElement;
            }
        });
    }
}
