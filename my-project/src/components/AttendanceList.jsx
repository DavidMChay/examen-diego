import React from "react";

const AttendanceList = ({ data }) => {
  return (
    <div style={styles.card}>
      <h3>Asistencia del día</h3>
      <table style={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Entrada</th>
            <th>Salida</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {data.map((r) => (
            <tr key={r.id}>
              <td>{r.employeeId}</td>
              <td>{r.name}</td>
              <td>{r.entryTime || "-"}</td>
              <td>{r.exitTime || "-"}</td>
              <td>{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const styles = {
  card: {
    background: "#fff",
    padding: 15,
    borderRadius: 10,
    boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse"
  }
};

export default AttendanceList;
