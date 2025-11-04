import React from "react";

const EventFeed = ({ events }) => {
  return (
    <div style={styles.card}>
      <h3>Eventos en tiempo real</h3>
      <ul style={styles.list}>
        {events.map((e, i) => (
          <li key={i} style={styles.item(e.type)}>
            <b>{e.type}</b> - {e.name || e.employeeId} ({e.time})
          </li>
        ))}
      </ul>
    </div>
  );
};

const styles = {
  card: {
    background: "#fff",
    padding: 15,
    borderRadius: 10,
    boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
    height: "100%",
    overflowY: "auto"
  },
  list: {
    listStyle: "none",
    padding: 0
  },
  item: (type) => ({
    background:
      type === "Alerta"
        ? "#ffcccc"
        : type === "Salida"
        ? "#e0f7fa"
        : "#d9ffd9",
    marginBottom: 5,
    padding: 8,
    borderRadius: 5
  })
};

export default EventFeed;
