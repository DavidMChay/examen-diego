import axios from "axios";

const API_URL = "http://localhost:4000";

async function simulate() {
  console.log("Simulación iniciada...");

  const employees = [
    { id: "E001", name: "Ana Pérez" },
    { id: "E002", name: "Luis Gómez" },
    { id: "E003", name: "Diego Rivera" }
  ];

  for (const emp of employees) {
    await axios.post(`${API_URL}/entry`, emp).catch(err => console.log(err.response?.data));
  }

  // Espera 3 segundos y simula salidas
  setTimeout(async () => {
    for (const emp of employees) {
      await axios.post(`${API_URL}/exit`, { employeeId: emp.id });
    }
    console.log("✅ Simulación completa");
  }, 3000);
}

simulate();
