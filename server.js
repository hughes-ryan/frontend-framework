import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";

import {loadData, saveData} from "./example/dataStorage.js";

const CONTENT_TYPES = {
    ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json",
};

const server = http.createServer(async (req, res) => {
    const url = req.url;
    const method = req.method;

    if (url === "/api/state" && method === "GET") {
        try {
            const state = await loadData();
            res.writeHead(200, {"Content-Type": "application/json"});
            return res.end(JSON.stringify(state));
        } catch {
            res.writeHead(500);
            return res.end("Failed to load state");
        }
    }

    if (url === "/api/tasks" && method === "POST") {
        let body = "";
        req.on("data", (chuck) => {
            body += chuck;
        });
        req.on("end", async () => {
            const parsed = JSON.parse(body);
            const state = await loadData();
            if (!parsed.projectId || !parsed.title) return;
            const newTask = {
                id: state.nextTaskId, projectId: Number(parsed.projectId), title: parsed.title, done: false,
            };
            state.tasks.push(newTask);
            state.nextTaskId++;
            await saveData(state);
            res.writeHead(200, {"Content-Type": "application/json"});
            return res.end(JSON.stringify(newTask));
        });
        return;
    }

    if (url.startsWith("/api/tasks/") && method === "PATCH") {
        try {
            const id = Number(url.split("/")[3]);
            const state = await loadData();
            const updatedTasks = state.tasks.map((task) => {
                if (task.id === id) {
                    return {...task, done: !task.done};
                }
                return task;
            });
            const updatedTask = updatedTasks.find((task) => task.id === id);
            const updatedState = {...state, tasks: updatedTasks};

            await saveData(updatedState);
            res.writeHead(200, {"Content-Type": "application/json"});
            return res.end(JSON.stringify(updatedTask));
        } catch {
            res.writeHead(500);
            return res.end("Failed to update resource");
        }
    }

    if (url.startsWith("/api/tasks/") && method === "DELETE") {
        try {
            const id = Number(url.split("/")[3]);
            const state = await loadData();
            const updatedTasks = state.tasks.filter((item) => item.id !== id);
            const updatedState = {...state, tasks: updatedTasks};
            await saveData(updatedState);
            res.writeHead(204);
            return res.end();
        } catch {
            res.writeHead(500);
            return res.end("Failed to delete resource");
        }
    }

    if (url.startsWith("/framework")) {
        const filePath = "." + url;
        const file = await fs.readFile(filePath);
        //TODO unreseloved writeHead method
        res.writeHead(200, {"Content-Type": getContentType(filePath)});
        return res.end(file);
    }

    let file;
    let filePath = "./example" + url;
    const ext = path.extname(url);
    if (url === "/") {
        filePath = "./example/index.html";
    }
    try {
        file = await fs.readFile(filePath);
    } catch {
        if (ext) {
            res.writeHead(404);
            return res.end("Not Found");
        }
        filePath = "./example/index.html";
        file = await fs.readFile(filePath);
    }
    res.writeHead(200, {"Content-Type": getContentType(filePath)});
    return res.end(file);
});

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});

function getContentType(filePath) {
    const ext = path.extname(filePath);
    return CONTENT_TYPES[ext] || "text/plain";
}
