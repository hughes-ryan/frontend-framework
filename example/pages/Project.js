import {
  apiDelete,
  apiPatch,
  apiPost,
  createElement,
  debounce,
  getState,
  navigate,
  setState,
} from "../../framework/index.js";

import { NotFound } from "./NotFound.js";

export function Project({ id: projectId }) {
  const state = getState();

  const project = state.projects.find(
    (project) => projectId === project.id.toString(),
  );
  if (!project) {
    return NotFound();
  }

  const tasks = state.tasks;
  let searchTerm = state.searchTerm;
  const tasksByProjectId = tasks.filter(
    (task) => task.projectId.toString() === projectId,
  );

  const debouncedUpdate = debounce((value) => {
    setState({ searchTerm: value });
  }, 300);

  return createElement(
    "div",
    { class: "page project" },
    createElement("h1", { class: "project__title" }, project.title),
    createElement(
      "div",
      { class: "project__content-container" },
      SearchTermInput(searchTerm, debouncedUpdate),
      TaskList(tasksByProjectId, searchTerm),
      AddTaskForm(projectId),
    ),
  );
}

function SearchTermInput(searchTerm, debouncedUpdate) {
  return createElement(
    "input",
    {
      class: "project__input",
      onInput: (e) => {
        debouncedUpdate(e.target.value);
      },
      placeholder: "Search tasks...",
      value: searchTerm,
    },
    "",
  );
}

function TaskList(tasksByProjectId, searchTerm) {
  return createElement(
    "ul",
    { class: "project__task-list" },
    ...tasksByProjectId
      .filter((task) =>
        task.title.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      .map((task) => TaskItem(task)),
  );
}

function TaskItem(task) {
  return createElement(
    "li",
    {
      class: "project__task-item",
      onClick: async (e) => {
        const updatedTask = await apiPatch(`/api/tasks/${task.id}/toggle`);
        setState((prev) => ({
          ...prev,
          tasks: prev.tasks.map((task) =>
            task.id === updatedTask.id ? updatedTask : task,
          ),
        }));
      },
      delegate: true,
    },
    TaskTitle(task),
    DeleteTaskButton(task),
  );
}

function TaskTitle(task) {
  return createElement(
    "span",
    {
      class: task.done ? "project__task-done" : "",
    },
    task.title,
  );
}

function DeleteTaskButton(task) {
  return createElement(
    "button",
    {
      class: "button project__button-delete",
      onClick: async (e) => {
        try {
          await apiDelete(`/api/tasks/${task.id}`);
          setState((prev) => ({
            ...prev,
            tasks: prev.tasks.filter((item) => item.id !== task.id),
          }));
        } catch (err) {
          console.error(err);
        }
      },
      delegate: true,
    },
    "X",
  );
}

function AddTaskForm(projectId) {
  return createElement(
    "form",
    {
      class: "project__form",
      onSubmit: async (e) => {
        const newTaskTitle = e.target.newTask.value.trim();
        if (newTaskTitle === "") return;
        try {
          const newTask = await apiPost("/api/tasks", {
            projectId: projectId,
            title: newTaskTitle,
          });
          setState((prev) => ({
            ...prev,
            tasks: [...prev.tasks, newTask],
          }));
        } catch (e) {
          console.error(e);
        }
      },
      onSubmitOptions: {
        preventDefault: true,
      },
      delegate: true,
    },
    AddTaskInput(),
    AddTaskButton(),
  );
}

function AddTaskInput() {
  return createElement(
    "input",
    {
      class: "project__input",
      name: "newTask",
      placeholder: "Enter a new task",
    },
    "",
  );
}
function AddTaskButton() {
  return createElement(
    "button",
    { type: "submit", class: "button project__button-add" },
    "Add",
  );
}
