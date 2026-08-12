const API = "http://localhost:5000/api";
let token = localStorage.getItem("taskflow_token");
let currentUser = JSON.parse(localStorage.getItem("taskflow_user") || "null");
let tasks = [];
let authMode = "login";

const $ = (id) => document.getElementById(id);

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[c]));
}

async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(API + path, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) logout(false);
    throw new Error(data.message || "Something went wrong.");
  }
  return data;
}

function setAuthMode(mode) {
  authMode = mode;
  document.querySelectorAll(".auth-tab").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });
  $("nameGroup").classList.toggle("hidden", mode !== "register");
  $("authSubmit").textContent = mode === "login" ? "Login" : "Create Account";
}

document.querySelectorAll(".auth-tab").forEach(btn => {
  btn.addEventListener("click", () => setAuthMode(btn.dataset.mode));
});

$("authForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  try {
    const payload = {
      name: $("name").value,
      email: $("email").value,
      password: $("password").value
    };

    const data = await api(authMode === "login" ? "/auth/login" : "/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    token = data.token;
    currentUser = data.user;
    localStorage.setItem("taskflow_token", token);
    localStorage.setItem("taskflow_user", JSON.stringify(currentUser));
    $("authForm").reset();
    enterApp();
    showToast(data.message);
  } catch (error) {
    showToast(error.message);
  }
});

function enterApp() {
  $("authScreen").classList.add("hidden");
  $("appScreen").classList.remove("hidden");
  $("sidebarName").textContent = currentUser?.name || "User";
  $("sidebarEmail").textContent = currentUser?.email || "";
  $("sidebarAvatar").textContent = (currentUser?.name || "U").charAt(0).toUpperCase();
  loadTasks();
}

async function loadTasks() {
  try {
    tasks = await api("/tasks");
    render();
  } catch (error) {
    showToast(error.message);
  }
}

function render() {
  const search = $("searchInput").value.trim().toLowerCase();
  const status = $("statusFilter").value;

  $("totalCount").textContent = tasks.length;
  $("todoCount").textContent = tasks.filter(t => t.status === "To Do").length;
  $("progressCount").textContent = tasks.filter(t => t.status === "In Progress").length;
  $("completedCount").textContent = tasks.filter(t => t.status === "Completed").length;

  const filtered = tasks.filter(task => {
    const matchesSearch = `${task.title} ${task.description}`.toLowerCase().includes(search);
    const matchesStatus = status === "All" || task.status === status;
    return matchesSearch && matchesStatus;
  });

  $("taskList").innerHTML = filtered.map(taskCard).join("");
  $("emptyState").classList.toggle("hidden", filtered.length !== 0);
}

function taskCard(task) {
  const priorityClass = `priority-${task.priority.toLowerCase()}`;
  const statusClass = task.status === "To Do" ? "status-todo" :
    task.status === "In Progress" ? "status-progress" : "status-completed";

  const due = task.dueDate
    ? new Date(task.dueDate + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "No due date";

  return `
    <article class="task-card">
      <div class="task-top">
        <h3 class="task-title">${escapeHTML(task.title)}</h3>
        <div class="task-actions">
          <button class="icon-btn" title="Edit" onclick="editTask('${task.id}')">✎</button>
          <button class="icon-btn delete-btn" title="Delete" onclick="deleteTask('${task.id}')">⌫</button>
        </div>
      </div>
      <p class="task-description">${escapeHTML(task.description || "No description added.")}</p>
      <div class="badges">
        <span class="badge ${priorityClass}">${escapeHTML(task.priority)} Priority</span>
        <span class="badge ${statusClass}">${escapeHTML(task.status)}</span>
      </div>
      <div class="task-footer">
        <span class="due">◷ Due: ${due}</span>
      </div>
    </article>
  `;
}

function openModal(task = null) {
  $("modal").classList.remove("hidden");
  $("modalTitle").textContent = task ? "Edit task" : "Create a task";
  $("taskId").value = task?.id || "";
  $("taskTitle").value = task?.title || "";
  $("taskDescription").value = task?.description || "";
  $("taskPriority").value = task?.priority || "Medium";
  $("taskStatus").value = task?.status || "To Do";
  $("taskDueDate").value = task?.dueDate || "";
  setTimeout(() => $("taskTitle").focus(), 50);
}

function closeModal() {
  $("modal").classList.add("hidden");
}

$("addTaskBtn").addEventListener("click", () => openModal());
$("emptyAddBtn").addEventListener("click", () => openModal());
$("closeModal").addEventListener("click", closeModal);
$("cancelModal").addEventListener("click", closeModal);
$("modal").addEventListener("click", (e) => {
  if (e.target === $("modal")) closeModal();
});

$("taskForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = $("taskId").value;
  const payload = {
    title: $("taskTitle").value,
    description: $("taskDescription").value,
    priority: $("taskPriority").value,
    status: $("taskStatus").value,
    dueDate: $("taskDueDate").value
  };

  try {
    if (id) {
      await api(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(payload) });
      showToast("Task updated.");
    } else {
      await api("/tasks", { method: "POST", body: JSON.stringify(payload) });
      showToast("Task created.");
    }

    closeModal();
    await loadTasks();
  } catch (error) {
    showToast(error.message);
  }
});

window.editTask = function(id) {
  const task = tasks.find(t => t.id === id);
  if (task) openModal(task);
};

window.deleteTask = async function(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  if (!confirm(`Delete "${task.title}"?`)) return;

  try {
    await api(`/tasks/${id}`, { method: "DELETE" });
    showToast("Task deleted.");
    await loadTasks();
  } catch (error) {
    showToast(error.message);
  }
};

$("searchInput").addEventListener("input", render);
$("statusFilter").addEventListener("change", render);

function logout(showMessage = true) {
  token = null;
  currentUser = null;
  tasks = [];
  localStorage.removeItem("taskflow_token");
  localStorage.removeItem("taskflow_user");
  $("appScreen").classList.add("hidden");
  $("authScreen").classList.remove("hidden");
  if (showMessage) showToast("Logged out.");
}

$("logoutBtn").addEventListener("click", () => logout());

if (token && currentUser) {
  enterApp();
} else {
  setAuthMode("login");
}
