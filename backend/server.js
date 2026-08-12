const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");

const app = express();
const PORT = process.env.PORT || 5000;

const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

for (const file of ["users.json", "tasks.json"]) {
  const filePath = path.join(dataDir, file);
  if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, "[]");
}

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Task Management API is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "API route not found." });
});

app.listen(PORT, () => {
  console.log(`Task Management API running at http://localhost:${PORT}`);
});
