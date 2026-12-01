
const taskList = document.getElementById("task-list");
const form = document.getElementById("add-form");
const input = document.getElementById("task-input");

const totalCount = document.getElementById("total-count");
const completedCount = document.getElementById("completed-count");
const pendingCount = document.getElementById("pending-count");

async function loadTasks() {
  try {
    const response = await fetch("/tasks");

    if (!response.ok) {
      throw new Error("Failed to load tasks");
    }

    const tasks = await response.json();

    updateStatistics(tasks);
    renderTasks(tasks);

  } catch (error) {
    taskList.innerHTML =
      '<p class="empty">Unable to connect to the server.</p>';

    console.error(error);
  }
}

function updateStatistics(tasks) {
  const completed = tasks.filter(task => task.completed).length;
  const pending = tasks.length - completed;

  totalCount.textContent = tasks.length;
  completedCount.textContent = completed;
  pendingCount.textContent = pending;
}

function renderTasks(tasks) {
  taskList.innerHTML = "";

  if (tasks.length === 0) {
    taskList.innerHTML =
      '<p class="empty">No tasks yet. Add your first task!</p>';
    return;
  }

  tasks.forEach(task => {
    const taskElement = document.createElement("div");

    taskElement.className = task.completed
      ? "task done"
      : "task";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;

    checkbox.addEventListener("change", () => {
      updateTask(task.id, checkbox.checked);
    });

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = task.title;

    const status = document.createElement("span");
    status.className = "status";
    status.textContent = task.completed
      ? "Completed"
      : "Pending";

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      deleteTask(task.id);
    });

    taskElement.append(
      checkbox,
      title,
      status,
      deleteButton
    );

    taskList.appendChild(taskElement);
  });
}

form.addEventListener("submit", async event => {
  event.preventDefault();

  const title = input.value.trim();

  if (!title) return;

  try {
    const response = await fetch("/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ title })
    });

    if (!response.ok) {
      throw new Error("Failed to add task");
    }

    input.value = "";
    await loadTasks();

  } catch (error) {
    alert("Unable to add task.");
    console.error(error);
  }
});

async function updateTask(id, completed) {
  try {
    const response = await fetch(`/tasks/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ completed })
    });

    if (!response.ok) {
      throw new Error("Failed to update task");
    }

    await loadTasks();

  } catch (error) {
    alert("Unable to update task.");
    console.error(error);
  }
}

async function deleteTask(id) {
  const confirmed = confirm("Are you sure you want to delete this task?");

  if (!confirmed) return;

  try {
    const response = await fetch(`/tasks/${id}`, {
      method: "DELETE"
    });

    if (!response.ok) {
      throw new Error("Failed to delete task");
    }

    await loadTasks();

  } catch (error) {
    alert("Unable to delete task.");
    console.error(error);
  }
}

loadTasks();
