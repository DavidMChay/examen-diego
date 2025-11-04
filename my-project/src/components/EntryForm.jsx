// src/components/EntryForm.jsx
import React, { useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function EntryForm({ onSuccess }) {
  const [employeeId, setEmployeeId] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  const trim = (s) => (s ? String(s).trim() : "");

  async function handleEntry(e) {
    e && e.preventDefault();
    setMsg(null);

    const id = trim(employeeId);
    const nm = trim(name);
    if (!id) return setMsg({ type: "error", text: "ID del empleado es obligatorio." });
    if (!nm) return setMsg({ type: "error", text: "Nombre es obligatorio para registrar entrada." });

    try {
      setLoading(true);
      const res = await axios.post(`${API}/entry`, { employeeId: id, name: nm });
      setMsg({ type: "success", text: "Entrada registrada: " + res.data.employeeId });
      setEmployeeId("");
      setName("");
      if (onSuccess) onSuccess();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.error || err.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleExit(e) {
    e && e.preventDefault();
    setMsg(null);

    const id = trim(employeeId);
    if (!id) return setMsg({ type: "error", text: "ID del empleado es obligatorio para registrar salida." });

    try {
      setLoading(true);
      const res = await axios.post(`${API}/exit`, { employeeId: id });
      setMsg({ type: "success", text: `Salida registrada: ${res.data.employeeId || id}` });
      setEmployeeId("");
      if (onSuccess) onSuccess();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.error || err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ background: "#fff", padding: 12, borderRadius: 8 }}>
      <h3>Registrar</h3>
      <div style={{ marginBottom: 8 }}>
        <label style={{ display: "block", fontSize: 13 }}>ID Empleado</label>
        <input
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
          placeholder="E001"
          style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #ddd" }}
        />
      </div>

      <div style={{ marginBottom: 8 }}>
        <label style={{ display: "block", fontSize: 13 }}>Nombre (solo para ENTRADA)</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Juan Pérez"
          style={{ width: "100%", padding: 8, borderRadius: 6, border: "1px solid #ddd" }}
        />
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={handleEntry}
          disabled={loading}
          style={{ flex: 1, padding: 10, borderRadius: 6, background: "#2b6ef6", color: "#fff", border: "none" }}
        >
          {loading ? "Enviando..." : "Registrar Entrada"}
        </button>

        <button
          onClick={handleExit}
          disabled={loading}
          style={{ padding: 10, borderRadius: 6, background: "#f44336", color: "#fff", border: "none" }}
        >
          {loading ? "Enviando..." : "Registrar Salida"}
        </button>
      </div>

      {msg && (
        <div style={{ marginTop: 10, color: msg.type === "error" ? "#b00020" : "#00695c" }}>
          {msg.text}
        </div>
      )}

      <div style={{ marginTop: 8, fontSize: 12, color: "#666" }}>
        <strong>Nota:</strong> El campo Nombre solo es requerido al registrar <em>entrada</em>. La salida requiere únicamente el ID.
      </div>
    </div>
  );
}
