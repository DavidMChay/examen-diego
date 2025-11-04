// src/components/AttendanceTable.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function AttendanceList() {
  const [records, setRecords] = useState([]);
  const [events, setEvents] = useState([]);

  // Inicializa el socket una sola vez
  useEffect(() => {
    const socket = io(API);

    socket.on("entry", (data) => {
      console.log("Evento ENTRY:", data);
      setRecords((prev) => [data, ...prev]); // agrega arriba
      setEvents((prev) => [
        { type: "Entrada", time: data.entryTime, text: `${data.name} (${data.employeeId})` },
        ...prev,
      ]);
    });

    socket.on("exit", (data) => {
      console.log("Evento EXIT:", data);
      // actualiza el registro correspondiente
      setRecords((prev) =>
        prev.map((r) =>
          r.employeeId === data.employeeId
            ? { ...r, exitTime: data.exitTime || data.time, status: "Completado" }
            : r
        )
      );
      setEvents((prev) => [
        { type: "Salida", time: data.exitTime || data.time, text: `Empleado ${data.employeeId}` },
        ...prev,
      ]);
    });

    socket.on("alert", (data) => {
      console.log("Evento ALERT:", data);
      setEvents((prev) => [
        { type: "⚠️ Retraso", time: data.time, text: `${data.name} (${data.employeeId})` },
        ...prev,
      ]);
    });

    return () => socket.disconnect();
  }, []);

  // Carga inicial
  async function fetchData() {
    try {
      const res = await axios.get(`${API}/attendance?range=daily`);
      setRecords(res.data.reverse());
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
      {/* TABLA PRINCIPAL */}
      <div style={{ flex: 2 }}>
        <h3>Asistencia del día</h3>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ background: "#f0f0f0" }}>
            <tr>
              <th>ID</th>
              <th>Empleado</th>
              <th>Fecha</th>
              <th>Entrada</th>
              <th>Salida</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", padding: "1rem", color: "#777" }}>
                  No hay registros
                </td>
              </tr>
            ) : (
              records.map((r) => (
                <tr key={r.id} style={{ borderBottom: "1px solid #ddd" }}>
                  <td>{r.employeeId}</td>
                  <td>{r.name}</td>
                  <td>{r.date}</td>
                  <td>{r.entryTime || "-"}</td>
                  <td>{r.exitTime || "-"}</td>
                  <td>{r.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* EVENTOS EN VIVO */}
      <div style={{ flex: 1 }}>
        <h3>Eventos en vivo</h3>
        <div
          style={{
            background: "#fff",
            border: "1px solid #ccc",
            borderRadius: 8,
            padding: "0.5rem",
            maxHeight: "400px",
            overflowY: "auto",
          }}
        >
          {events.length === 0 ? (
            <p style={{ color: "#777", fontSize: "0.9rem" }}>Sin eventos aún</p>
          ) : (
            events.map((ev, idx) => (
              <div
                key={idx}
                style={{
                  background:
                    ev.type.includes("Retraso") ? "#ffebee" : ev.type === "Salida" ? "#e3f2fd" : "#e8f5e9",
                  marginBottom: "6px",
                  padding: "6px 8px",
                  borderRadius: 6,
                  fontSize: "0.9rem",
                }}
              >
                <strong>{ev.type}</strong> — {ev.text} ({ev.time})
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
