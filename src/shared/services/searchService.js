import api from "../../api/axios";
import { toRows } from "../utils/apiRows";

export async function searchClinicalRecords(query, { signal } = {}) {
  const response = await api.get("/search", {
    params: { q: query },
    signal,
  });
  return response.data;
}

// Premios del canje que coinciden con el texto (solo secretarias: el backend responde 403 a los demas).
export async function searchRewards(query, { signal } = {}) {
  const response = await api.get("/loyalty/rewards", {
    params: { q: query },
    signal,
  });
  const data = response.data;
  return toRows(data);
}
