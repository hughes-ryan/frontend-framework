import {
  createElement,
  getState,
  setState,
  navigate,
} from "../../framework/index.js";

export function Home() {
  const state = getState();
  const projects = state.projects;
  const lastProjectId = state.lastProjectId;
  return createElement(
    "div",
    { class: "page home" },
    createElement("h1", { class: "home__title" }, "Let's slay some dragons!"),
    createElement(
      "div",
      { class: "home__button-container" },
      ...projects.map((project) =>
        createElement(
          "button",
          {
            onClick: () => {
              if (lastProjectId !== project.id) {
                setState({ searchTerm: "", lastProjectId: project.id });
              }
              navigate(`/project/${project.id}`);
            },
            class: "button home__button",
          },
          project.title,
        ),
      ),
    ),
  );
}
