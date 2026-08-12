const express = require("express");
const fs = require("fs");
const path = require("path");
const { authenticate } = require("../middleware/auth");

const router = express.Router();
const tasksFile = path.join(__dirname, "../data/tasks.json");

function readTasks() {
  return JSON.parse(fs.readFileSync(tasksFile, "utf8"));
}

function writeTasks(tasks) {
  fs.writeFileSync(tasksFile, JSON.stringify(tasks, null, 2));
}

router.use(authenticate);

router.get("/", (req, res) => {
  const tasks = readTasks()
    .filter((task) => task.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json(tasks);
});

router.post("/", (req, res) => {
  const { title, description = "", priority = "Medium", status = "To Do", dueDate = "" } = req.body;

  if (!title?.trim()) {
    return res.status(400).json({ message: "Task title is required." });
  }

  const validPriorities = ["Low", "Medium", "High"];
  const validStatuses = ["To Do", "In Progress", "Completed"];

  if (!validPriorities.includes(priority) || !validStatuses.includes(status)) {
    return res.status(400).json({ message: "Invalid priority or status." });
  }

  const tasks = readTasks();
  const task = {
    id: Date.now().toString(),
    userId: req.user.id,
    title: title.trim(),
    description: description.trim(),
    priority,
    status,
    dueDate,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  tasks.push(task);
  writeTasks(tasks);
  res.status(201).json(task);
});

router.put("/:id", (req, res) => {
  const tasks = readTasks();
  const index = tasks.findIndex(
    (task) => task.id === req.params.id && task.userId === req.user.id
  );

  if (index === -1) {
    return res.status(404).json({ message: "Task not found." });
  }

  const current = tasks[index];
  const next = {
    ...current,
    title: req.body.title?.trim() ?? current.title,
    description: req.body.description?.trim() ?? current.description,
    priority: req.body.priority ?? current.priority,
    status: req.body.status ?? current.status,
    dueDate: req.body.dueDate ?? current.dueDate,
    updatedAt: new Date().toISOString()
  };

  if (!next.title) {
    return res.status(400).json({ message: "Task title is required." });
  }

  if (!["Low", "Medium", "High"].includes(next.priority)) {
    return res.status(400).json({ message: "Invalid priority." });
  }

  if (!["To Do", "In Progress", "Completed"].includes(next.status)) {
    return res.status(400).json({ message: "Invalid status." });
  }

  tasks[index] = next;
  writeTasks(tasks);
  res.json(next);
});

router.delete("/:id", (req, res) => {
  const tasks = readTasks();
  const exists = tasks.some(
    (task) => task.id === req.params.id && task.userId === req.user.id
  );

  if (!exists) {
    return res.status(404).json({ message: "Task not found." });
  }

  writeTasks(tasks.filter(
    (task) => !(task.id === req.params.id && task.userId === req.user.id)
  ));

  res.json({ message: "Task deleted successfully." });
});

module.exports = router;
