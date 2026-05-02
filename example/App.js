import { getState, setState } from "../framework/index.js";

import { Home } from "./pages/Home.js";
import { Project } from "./pages/Project.js";
import { NotFound } from "./pages/NotFound.js";
import { routes } from "./routes.js";

export function App() {
  return RouteRenderer();
}

function RouteRenderer() {
  const path = window.location.pathname;
  const routeMatch = matchPathPattern(path, "/project/:id");
  let Component;
  let props = {};
  if (routeMatch) {
    Component = routeMatch.component;
    props = routeMatch.params;
  } else if (routes[path]) {
    Component = routes[path];
  } else {
    Component = NotFound;
  }
  return Component(props);

  function matchPathPattern(path, pathPattern) {
    const pathPatternParts = pathPattern.split("/");
    const pathParts = path.split("/");
    let params = {};
    if (pathPatternParts.length !== pathParts.length) return;
    for (let i = 0; i < pathParts.length; i++) {
      if (pathPatternParts[i].startsWith(":")) {
        params[pathPatternParts[i].substring(1)] = pathParts[i];
      } else {
        if (pathParts[i] !== pathPatternParts[i]) return;
      }
    }
    return { component: Project, params: params };
  }
}
