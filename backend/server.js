import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import { createServer } from "http";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import { v4 as uuidv4 } from "uuid";

const app = express();
const server = createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
app.use(cors());
app.use(express.json());

// --- DB INIT ---
const db = await open({
  filename: "./worktrack.db",
  driver: sqlite3.Database
});

await db.exec(`
  CREATE TABLE IF NOT EXISTS attendance (
    id TEXT PRIMARY KEY,
    employeeId TEXT,
    name TEXT,
    date TEXT,
    entryTime TEXT,
    exitTime TEXT,
    status TEXT
  )
`);

// --- EVENTOS ---
const EVENT_TYPES = {
  ENTRY: "entry",
  EXIT: "exit",
  ALERT: "alert"
};

// --- FUNCIONES ---
async function registerEntry(employeeId, name) {
  // Validaciones servidor-side (no confiar en el front)
  if (!employeeId || String(employeeId).trim() === "") {
    throw new Error("employeeId es obligatorio");
  }
  if (!name || String(name).trim() === "") {
    throw new Error("name es obligatorio");
  }

  const today = new Date().toISOString().split("T")[0];
  const now = new Date();
  const time = now.toTimeString().split(" ")[0];

  const existing = await db.get(
    "SELECT * FROM attendance WHERE employeeId = ? AND date = ?",
    [employeeId, today]
  );
  if (existing) throw new Error("Ya existe un registro para hoy");

  const status = time > "09:00:00" ? "Retraso" : "A tiempo";
  const id = uuidv4();

  await db.run(
    "INSERT INTO attendance (id, employeeId, name, date, entryTime, status) VALUES (?, ?, ?, ?, ?, ?)",
    [id, employeeId, name, today, time, status]
  );

  const record = { id, employeeId, name, date: today, entryTime: time, status };
  io.emit(EVENT_TYPES.ENTRY, record);
  if (status === "Retraso") {
    io.emit(EVENT_TYPES.ALERT, { type: "Retraso", ...record, message: "Empleado llegó tarde" });
  }
  return record;
}

async function registerExit(employeeId) {
  if (!employeeId || String(employeeId).trim() === "") {
    throw new Error("employeeId es obligatorio");
  }

  const today = new Date().toISOString().split("T")[0];
  const now = new Date();
  const time = now.toTimeString().split(" ")[0];

  const record = await db.get(
    "SELECT * FROM attendance WHERE employeeId = ? AND date = ?",
    [employeeId, today]
  );
  if (!record) throw new Error("No existe registro de entrada para este empleado hoy");
  if (record.exitTime) throw new Error("La salida ya fue registrada");

  await db.run(
    "UPDATE attendance SET exitTime = ?, status = ? WHERE id = ?",
    [time, "Completado", record.id]
  );

  const updated = { ...record, exitTime: time, status: "Completado" };
  io.emit(EVENT_TYPES.EXIT, updated);
  return updated;
}

// --- ENDPOINTS REST (reemplaza app.post('/entry') y '/exit') ---
app.post("/entry", async (req, res) => {
  const { employeeId, name } = req.body || {};
  try {
    const record = await registerEntry(employeeId, name);
    res.json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/exit", async (req, res) => {
  const { employeeId } = req.body || {};
  try {
    const record = await registerExit(employeeId);
    res.json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});


// --- ENDPOINTS REST ---
app.get("/attendance", async (req, res) => {
  const { range = "daily" } = req.query;
  const today = new Date().toISOString().split("T")[0];

  let query = "SELECT * FROM attendance WHERE date = ?";
  let params = [today];

  if (range === "weekly") {
    const start = new Date();
    start.setDate(start.getDate() - 7);
    query = "SELECT * FROM attendance WHERE date >= ?";
    params = [start.toISOString().split("T")[0]];
  }

  const result = await db.all(query, params);
  res.json(result);
});

app.post("/entry", async (req, res) => {
  const { employeeId, name } = req.body;
  try {
    const record = await registerEntry(employeeId, name);
    res.json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/exit", async (req, res) => {
  const { employeeId } = req.body;
  try {
    const record = await registerExit(employeeId);
    res.json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- SOCKET.IO ---
io.on("connection", (socket) => {
  console.log("Cliente conectado:", socket.id);
});

// --- START SERVER ---
const PORT = 4000;
server.listen(PORT, () => console.log(`✅ Servidor en puerto ${PORT}`));
