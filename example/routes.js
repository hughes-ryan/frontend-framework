import { Home } from "./pages/Home.js";
import { Project } from "./pages/Project.js";

export const routes = {
  "/": Home,
  "/project/:id": Project,
};
