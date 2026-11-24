// Reglas de presentación del canje de puntos. Las etiquetas visibles viven solo aquí;
// la API de Interactive Core manda códigos (contrato en prescript_backend/docs/fidelizacion.md).

export const REQUEST_STATUS = {
  pending_approval: { label: "Pendiente de aprobación", tone: "muted" },
  requested: { label: "Solicitada", tone: "info" },
  prepared: { label: "Preparada", tone: "info" },
  assigned: { label: "En camino", tone: "progress" },
  delivered: { label: "Entregada", tone: "success" },
  closed: { label: "Cerrada", tone: "success" },
  incident: { label: "Con incidencia", tone: "warning" },
  cancelled: { label: "Cancelada", tone: "danger" },
};

export const BLOCKED_MESSAGES = {
  program_disabled: "El canje de puntos todavía no está habilitado en tu país.",
  no_crm2_secretary: "Tus puntos todavía no están asignados. Fidelización lo hará pronto.",
  no_region: "Elige tu región para poder canjear.",
  account_blocked: "Tu cuenta está en revisión. Fidelización se pondrá en contacto contigo.",
  max_open_requests: "Llegaste al máximo de solicitudes abiertas. Podrás pedir más cuando se entregue alguna.",
};

export const BUSINESS_LINES = {
  laboratorio: "Laboratorio",
  imagenes: "Imágenes",
  fisioterapia: "Fisioterapia",
  otro: "Otro",
};

export const RECEIPT_OPTIONS = [
  { value: "yes", label: "Sí, la recibí" },
  { value: "partial", label: "Llegó incompleta" },
  { value: "no", label: "No la recibí" },
];

export const getStatus = (code) => REQUEST_STATUS[code] || { label: code || "Sin estado", tone: "muted" };

export const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

export const formatPoints = (value, locale = "es-HN") =>
  new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(toNumber(value));

export const formatDate = (value, locale = "es-HN", withTime = false) => {
  if (!value) return "Sin fecha";
  const options = { day: "2-digit", month: "short", year: "numeric" };
  if (withTime) Object.assign(options, { hour: "2-digit", minute: "2-digit" });
  return new Intl.DateTimeFormat(locale, options).format(new Date(value));
};

// Precio vigente de un premio: el de la promoción si existe.
export const rewardPrice = (reward) => toNumber(reward?.promo_points ?? reward?.points);

export const pointsMissing = (price, projected) => Math.max(0, toNumber(price) - toNumber(projected));

// Cuántas unidades se pueden pedir: lo disponible, acotado por el máximo por solicitud.
export const maxQuantity = (reward) => {
  const available = Math.max(0, Math.floor(toNumber(reward?.available)));
  const perRequest = Math.floor(toNumber(reward?.max_per_request));
  return perRequest > 0 ? Math.min(available, perRequest) : available;
};

// El mismo premio con otra talla o color es otra línea del carrito.
export const cartLineKey = (rewardId, attributes = {}) =>
  [rewardId, ...Object.keys(attributes).sort().map((name) => `${name}=${attributes[name]}`)].join("|");

export const cartPayload = (items) =>
  items.map(({ attributes, quantity, reward_id: rewardId }) => ({ attributes, quantity, reward_id: rewardId }));

export const describeAttributes = (attributes = {}) =>
  Object.entries(attributes)
    .map(([name, value]) => `${name}: ${value}`)
    .join(" · ");

export const bannerPath = ({ link_id: id, link_type: type } = {}) => {
  if (type === "reward" && id) return `/app/canje/premio/${id}`;
  if (type === "category" && id) return `/app/canje/catalogo?categoria=${id}`;
  if (type === "promotion") return "/app/canje/catalogo";
  return null;
};

// Llave para que un doble clic no cree dos solicitudes. randomUUID solo existe en contextos seguros.
export const newIdempotencyKey = () =>
  globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
