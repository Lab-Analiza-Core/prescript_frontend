// Los listados de la API llegan como lista completa o, si se pidio pagina, como { count, results }.
export const toRows = (payload) => (Array.isArray(payload) ? payload : payload?.results || []);

export const toTotal = (payload) => (Array.isArray(payload) ? payload.length : payload?.count ?? toRows(payload).length);
