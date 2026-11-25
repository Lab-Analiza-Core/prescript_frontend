import api from "../../../api/axios";

// Todas las rutas pasan por el backend de Prescript (/api/v1/loyalty), que agrega la secretaria y la llave
// de Interactive Core. El navegador nunca manda el id de la secretaria.
const BASE = "/loyalty";

// Solo viajan los filtros con valor.
const withQuery = (path, params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined && value !== false),
  ).toString();
  return `${BASE}/${path}${query ? `?${query}` : ""}`;
};

const get = async (path, params) => (await api.get(withQuery(path, params))).data;
const send = async (method, path, data, headers) => (await api.request({ data, headers, method, url: `${BASE}/${path}` })).data;

export const getSummary = () => get("summary");
export const syncPoints = () => send("post", "sync");
export const listMovements = (filters) => get("movements", filters);
export const listDoctors = () => get("doctors");
export const listRegions = () => get("regions");
export const saveRegion = (regionId) => send("put", "region", { region_id: regionId });
export const getHome = () => get("home");
export const listCategories = () => get("categories");
export const listRewards = (filters) => get("rewards", filters);
export const getReward = (rewardId) => get(`rewards/${rewardId}`);
export const validateCart = (items) => send("post", "cart/validate", { items });
export const createRequest = (payload, idempotencyKey) =>
  send("post", "requests", payload, { "Idempotency-Key": idempotencyKey });
export const listRequests = (filters) => get("requests", filters);
export const getRequest = (requestId) => get(`requests/${requestId}`);
export const cancelRequest = (requestId) => send("post", `requests/${requestId}/cancel`);
export const confirmReceipt = (requestId, payload) => send("post", `requests/${requestId}/confirmation`, payload);
export const getPublicConfirmation = (token) => get(`confirm/${encodeURIComponent(token)}`);
export const sendPublicConfirmation = (token, payload) => send("post", `confirm/${encodeURIComponent(token)}`, payload);
