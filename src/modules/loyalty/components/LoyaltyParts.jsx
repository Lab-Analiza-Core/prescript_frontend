import { Check, Minus, Plus, X } from "lucide-react";
import { createPortal } from "react-dom";

import { formatPoints, getStatus, rewardPrice, toNumber } from "../loyaltyUtils";

// Piezas pequeñas que comparten todas las pantallas del canje.

export function StatusBadge({ status }) {
  const { label, tone } = getStatus(status);
  return <span className={`loyalty-status tone-${tone}`}>{label}</span>;
}

export function PointsPrice({ locale, reward }) {
  const hasPromo = reward?.promo_points !== null && reward?.promo_points !== undefined;
  return (
    <span className="loyalty-price">
      {hasPromo ? <del>{formatPoints(reward.points, locale)}</del> : null}
      <strong>{formatPoints(rewardPrice(reward), locale)}</strong> pts
    </span>
  );
}

export function QuantityStepper({ label = "Cantidad", max, onChange, value }) {
  return (
    <div aria-label={label} className="loyalty-stepper" role="group">
      <button aria-label="Quitar uno" className="icon-button" disabled={value <= 1} onClick={() => onChange(value - 1)} type="button">
        <Minus size={16} aria-hidden="true" />
      </button>
      <span aria-live="polite">{value}</span>
      <button aria-label="Agregar uno" className="icon-button" disabled={value >= max} onClick={() => onChange(value + 1)} type="button">
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

// Mismo marco que ConfirmDialog, montado en body para que no lo recorte la transición de rutas.
export function LoyaltyDialog({ actions = null, children, eyebrow, icon: Icon, onClose, title }) {
  return createPortal(
    <div className="modal-layer" role="presentation">
      <button aria-label="Cerrar" className="modal-backdrop" onClick={onClose} type="button" />
      <section aria-labelledby="loyalty-dialog-title" aria-modal="true" className="profile-modal confirm-modal loyalty-dialog" role="dialog">
        <header className="modal-header">
          <div className="doctor-avatar">
            <Icon size={22} aria-hidden="true" />
          </div>
          <div>
            <span className="eyebrow">{eyebrow}</span>
            <h2 id="loyalty-dialog-title">{title}</h2>
          </div>
          <button aria-label="Cerrar" className="icon-button" onClick={onClose} type="button">
            <X size={19} aria-hidden="true" />
          </button>
        </header>
        <div className="confirm-body loyalty-dialog-body">{children}</div>
        {actions ? <div className="confirm-actions">{actions}</div> : null}
      </section>
    </div>,
    document.body,
  );
}

// Barra de avance hacia un premio: cuánto de su precio cubren los puntos disponibles.
export function PointsProgress({ compact = false, locale, price, projected }) {
  const total = toNumber(price);
  if (!total) return null;
  const have = Math.max(0, toNumber(projected));
  const percent = Math.min(100, Math.round((have / total) * 100));
  const missing = Math.max(0, total - have);
  const reached = missing === 0;

  return (
    <span className={`loyalty-progress${reached ? " is-reached" : ""}${compact ? " is-compact" : ""}`}>
      <span
        aria-label={reached ? "Te alcanza" : `Tienes el ${percent}% de los puntos`}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={percent}
        className="loyalty-progress-track"
        role="progressbar"
      >
        <span className="loyalty-progress-fill" style={{ width: `${percent}%` }} />
      </span>
      <span className="loyalty-progress-label">
        {reached ? "Te alcanza" : `Te faltan ${formatPoints(missing, locale)} pts`}
        {compact || reached ? null : <small> · tienes el {percent}%</small>}
      </span>
    </span>
  );
}

// Etapas de una solicitud, en el orden en que avanza. Cancelada o con incidencia se muestran aparte.
const STEPS = [
  { key: "requested", label: "Solicitada", statuses: ["pending_approval", "requested"] },
  { key: "prepared", label: "Preparada", statuses: ["prepared"] },
  { key: "assigned", label: "En camino", statuses: ["assigned"] },
  { key: "delivered", label: "Entregada", statuses: ["delivered", "incident"] },
  { key: "closed", label: "Cerrada", statuses: ["closed"] },
];

export function RequestProgress({ status }) {
  if (status === "cancelled") {
    return <p className="loyalty-progress-note tone-danger">Esta solicitud fue cancelada; sus puntos volvieron a estar disponibles.</p>;
  }
  const current = Math.max(0, STEPS.findIndex((step) => step.statuses.includes(status)));
  const firstLabel = status === "pending_approval" ? "Por aprobar" : STEPS[0].label;

  return (
    <div className="loyalty-steps-wrap">
      <ol className="loyalty-steps" aria-label="Avance de la solicitud">
        {STEPS.map((step, index) => {
          const state = index < current ? "done" : index === current ? "current" : "todo";
          return (
            <li aria-current={state === "current" ? "step" : undefined} className={`is-${state}`} key={step.key}>
              <span className="loyalty-step-dot">{state === "done" ? <Check size={14} aria-hidden="true" /> : index + 1}</span>
              <span className="loyalty-step-label">{index === 0 ? firstLabel : step.label}</span>
            </li>
          );
        })}
      </ol>
      {status === "incident" ? <p className="loyalty-progress-note tone-warning">La entrega tiene una incidencia; Fidelización la está revisando.</p> : null}
    </div>
  );
}

// Valores de un atributo (talla, color...) como botones: se ve todo de un vistazo y se elige con un toque.
export function AttributePicker({ attribute, onChange, value }) {
  return (
    <fieldset className="loyalty-attribute">
      <legend>
        {attribute.name}
        {value ? <span>: {value}</span> : <small> · elige una opción</small>}
      </legend>
      <div>
        {attribute.values.map((option) => (
          <button aria-pressed={value === option} className={value === option ? "active" : ""} key={option} onClick={() => onChange(option)} type="button">
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
