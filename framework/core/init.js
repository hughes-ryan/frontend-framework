import {mount} from "./mount.js";
import {setRenderContext, rerender, delegatedHandlersMap} from "./render.js";

export function init(App, rootElement) {
    setRenderContext(App, rootElement);
    mount(App(), rootElement);
    globalThis.addEventListener("popstate", () => rerender());

    const eventTypes = ["click", "input", "change", "submit"];
    for (const eventType of eventTypes) {
        rootElement.addEventListener(eventType, (e) => {
            let element = e.target;
            while (element && element !== rootElement) {
                if (delegatedHandlersMap.has(element)){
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
