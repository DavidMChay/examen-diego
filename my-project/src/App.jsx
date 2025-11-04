import React, { useEffect, useState } from "react";
import axios from "axios";
import io from "socket.io-client";
import { observer, observable } from "./observer.jsx";
import AttendanceList from "./components/AttendanceList.jsx";
import EntryForm from "./components/EntryForm.jsx";
import EventFeed from "./components/EventFeed.jsx";

const socket = io("http://localhost:4000");

const App = () => {
  const [attendance, setAttendance] = useState([]);
  const [events, setEvents] = useState([]);

  // Actualización en tiempo real con Observer
  useEffect(() => {
    observer.subscribe("updateAttendance", fetchAttendance);
    return () => observer.unsubscribe("updateAttendance", fetchAttendance);
  }, []);

  const fetchAttendance = async () => {
    const res = await axios.get("http://localhost:4000/attendance");
    setAttendance(res.data);
  };

  useEffect(() => {
    fetchAttendance();

    socket.on("entry", (data) => {
      setEvents((prev) => [{ type: "Entrada", ...data }, ...prev]);
      observer.notify("updateAttendance");
    });

    socket.on("exit", (data) => {
      setEvents((prev) => [{ type: "Salida", ...data }, ...prev]);
      observer.notify("updateAttendance");
    });

    socket.on("alert", (data) => {
      setEvents((prev) => [{ type: "Alerta", ...data }, ...prev]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>WorkTrack - Control de Asistencia</h1>
      <EntryForm onSubmitSuccess={() => observer.notify("updateAttendance")} />
      <div style={styles.grid}>
        <AttendanceList data={attendance} />
        <EventFeed events={events} />
      </div>
    </div>
  );
};

const styles = {
  container: {
    fontFamily: "Arial, sans-serif",
    padding: 20,
    background: "#f2f4f8",
    minHeight: "100vh"
  },
  title: {
    textAlign: "center",
    color: "#222"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: 20,
    marginTop: 20
  }
};

export default App;
