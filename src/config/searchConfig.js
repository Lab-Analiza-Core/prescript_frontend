import { normalizeRole } from "./accessConfig.js";

// Buscador superior por perfil: cada rol busca solo lo que puede abrir desde su menú.
// `groups` son los grupos de resultados, en orden; `routeKey` es la ruta (accessConfig) a la que
// lleva cada grupo, y la prueba de searchConfig.test.js comprueba que el rol tenga acceso a ella.
export const SEARCH_GROUPS = {
  patients: { label: "Pacientes", routeKey: "pacientes/:patientId" },
  appointments: { label: "Citas", routeKey: "agenda" },
  prescriptions: { label: "Recetas", routeKey: "recetas" },
  rewards: { label: "Premios del canje", routeKey: "canje" },
};

const PATIENTS_ONLY = {
  groups: ["patients"],
  placeholder: "Buscar paciente",
  title: "Encuentra un paciente",
  hint: "Escribe nombre, DNI, teléfono o correo.",
};

export const SEARCH_PROFILES = {
  doctor: {
    groups: ["patients", "appointments", "prescriptions"],
    placeholder: "Buscar paciente, cita o receta",
    title: "Encuentra un registro clínico",
    hint: "Escribe nombre, DNI, teléfono, motivo, diagnóstico, medicamento o número de receta.",
  },
  secretary: {
    groups: ["patients", "appointments", "rewards"],
    placeholder: "Buscar paciente, cita o premio",
    title: "Encuentra un paciente, una cita o un premio",
    hint: "Escribe nombre, DNI, teléfono, motivo de la cita o el nombre del premio.",
  },
  nurse: PATIENTS_ONLY,
  manager: PATIENTS_ONLY,
  admin: PATIENTS_ONLY,
};

// null: el rol no tiene buscador (paciente, administrador de organización).
export const getSearchProfile = (role) => SEARCH_PROFILES[normalizeRole(role)] || null;
