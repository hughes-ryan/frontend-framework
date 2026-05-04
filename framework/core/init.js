import {mount} from "./mount.js";
import {setRenderContext, rerender} from "./render.js";

export function init(App, rootElement) {
    setRenderContext(App, rootElement);
    mount(App(), rootElement);
    window.addEventListener("popstate", () => rerender());

    const eventTypes = ["click", "input", "change", "submit"];
    for (const eventType of eventTypes) {
        rootElement.addEventListener(eventType, (e) => {
            const target = e.target;
            let element = target;

            while (element && element !== rootElement) {
                if (element.__delegatedHandlers?.[eventType]) {
                    const {handler, options} = element.__delegatedHandlers[eventType];
                    if (options.preventDefault) e.preventDefault();
                    if (options.stopPropagation) e.stopPropagation();
                    handler(e)
                    return;
                }
                element = element.parentElement;
            }
        });
    }
}
