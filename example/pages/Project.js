import {
    apiDelete,
    apiPatch,
    apiPost,
    createElement,
    debounce,
    getState,
    setState,
} from "../../framework/index.js";

export function Project({id}) {
    const state = getState();
    const tasks = state.tasks;
    let searchTerm = state.searchTerm;
    const tasksByProjectId = tasks.filter(
        (task) => task.projectId.toString() === id,
    );
    const projectTitleById = state.projects.find(
        (project) => project.id.toString() === id,
    ).title;

    const debouncedUpdate = debounce((value) => {
        setState({searchTerm: value});
    }, 300);

    return createElement(
        "div",
        {class: "page project"},
        createElement("h1", {class: "project__title"}, projectTitleById),
        createElement(
            "div",
            {class: "project__content-container"},
            createElement(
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
            ),
            createElement(
                "ul",
                {class: "project__task-list"},
                ...tasksByProjectId
                    .filter((task) =>
                        task.title.toLowerCase().includes(searchTerm.toLowerCase()),
                    )
                    .map((task) =>
                        createElement(
                            "li",
                            {
                                class: "project__task-item",
                                onClick: async (e) => {
                                    const updatedTask = await apiPatch(
                                        `/api/tasks/${task.id}/toggle`,
                                    );
                                    setState((prev) => ({
                                        ...prev,
                                        tasks: prev.tasks.map((task) =>
                                            task.id === updatedTask.id ? updatedTask : task,
                                        ),
                                    }));
                                },
                                delegate: true,
                                lazy: true
                            },
                            createElement(
                                "span",
                                {
                                    class: task.done ? "project__task-done" : "",
                                },
                                task.title,
                            ),
                            createElement(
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
                                    delegate: true
                                },
                                "X",
                            ),
                        ),
                    ),
            ),
            createElement(
                "form",
                {
                    class: "project__form",
                    onSubmit: async (e) => {
                        const newTaskTitle = e.target.newTask.value.trim();
                        if (newTaskTitle === "") return;
                        try {
                            const newTask = await apiPost("/api/tasks", {
                                projectId: id,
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
                    delegate: true
                },
                createElement(
                    "input",
                    {
                        class: "project__input",
                        name: "newTask",
                        placeholder: "Enter a new task"
                    },
                    "",
                ),
                createElement(
                    "button",
                    {type: "submit", class: "button project__button-add"},
                    "Add",
                ),
            ),
        ),
    );
}
