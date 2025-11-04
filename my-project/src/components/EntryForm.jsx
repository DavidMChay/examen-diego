import React, { useState } from "react";
import axios from "axios";

const EntryForm = ({ onSubmitSuccess }) => {
  const [employeeId, setEmployeeId] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEntry = async () => {
    try {
      setLoading(true);
      await axios.post("http://localhost:4000/entry", { employeeId, name });
      onSubmitSuccess();
      setEmployeeId("");
      setName("");
    } catch (err) {
      alert(err.response?.data?.error || "Error al registrar entrada");
    } finally {
      setLoading(false);
    }
  };

  const handleExit = async () => {
    try {
      setLoading(true);
      await axios.post("http://localhost:4000/exit", { employeeId });
      onSubmitSuccess();
      setEmployeeId("");
    } catch (err) {
      alert(err.response?.data?.error || "Error al registrar salida");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.card}>
      <h3>Registrar asistencia</h3>
      <input
        placeholder="ID Empleado"
        value={employeeId}
        onChange={(e) => setEmployeeId(e.target.value)}
        style={styles.input}
      />
      <input
        placeholder="Nombre"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={styles.input}
      />
      <div style={styles.buttons}>
        <button onClick={handleEntry} disabled={loading} style={styles.btnEntry}>
          Entrada
        </button>
        <button onClick={handleExit} disabled={loading} style={styles.btnExit}>
          Salida
        </button>
      </div>
    </div>
  );
};

const styles = {
  card: {
    background: "#fff",
    padding: 20,
    borderRadius: 10,
    boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
    textAlign: "center"
  },
  input: {
    display: "block",
    width: "100%",
    marginBottom: 10,
    padding: 8,
    borderRadius: 5,
    border: "1px solid #ccc"
  },
  buttons: { display: "flex", gap: 10, justifyContent: "center" },
  btnEntry: { background: "#4caf50", color: "#fff", border: "none", padding: 10, borderRadius: 5 },
  btnExit: { background: "#f44336", color: "#fff", border: "none", padding: 10, borderRadius: 5 }
};

export default EntryForm;
