const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const app = require("../src/app");

let server;
let baseURL;

before(async () => {
    server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
    baseURL = `http://localhost:${server.address().port}`;
});

after(async () => {
    await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
    });
});

const send = (method, path, body) =>
    fetch(`${baseURL}${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body)
    });

test("GET / returns the welcome message", async () => {
    const response = await fetch(`${baseURL}/`);
    const text = await response.text();

    assert.equal(response.status, 200);
    assert.match(text, /DevOps Task Manager/);
});

test("POST /tasks rejects a non-string title", async () => {
    const response = await send("POST", "/tasks", { title: 123 });
    assert.equal(response.status, 400);
});

test("PUT /tasks/:id rejects a non-boolean completed", async () => {
    const created = await (await send("POST", "/tasks", { title: "Membre3 task" })).json();
    const response = await send("PUT", `/tasks/${created.id}`, { completed: "yes" });
    assert.equal(response.status, 400);
});

test("PUT /tasks/:id rejects an empty title", async () => {
    const created = await (await send("POST", "/tasks", { title: "Membre3 task 2" })).json();
    const response = await send("PUT", `/tasks/${created.id}`, { title: "  " });
    assert.equal(response.status, 400);
});

test("DELETE unknown task returns 404", async () => {
    const response = await send("DELETE", "/tasks/999999999999999");
    assert.equal(response.status, 404);
});
