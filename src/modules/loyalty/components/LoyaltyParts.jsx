import { Check, ChevronLeft, ChevronRight, Gift, Minus, Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";

import { formatPoints, getStatus, rewardPrice, toNumber } from "../loyaltyUtils";

// Piezas pequeñas que comparten todas las pantallas del canje.

// Imagen de un premio tal como la guarda Interactive Core (base64 o enlace). Sin imagen, o si no carga, el regalo.
export function ProductImage({ alt = "", iconSize = 22, lazy = false, src }) {
  const [failedSrc, setFailedSrc] = useState(null);
  if (!src || failedSrc === src) return <Gift size={iconSize} aria-hidden="true" />;
  return <img alt={alt} loading={lazy ? "lazy" : undefined} onError={() => setFailedSrc(src)} src={src} />;
}

// Slide con las imágenes de un premio (hasta 3): flechas, puntos y deslizar con el dedo. Con una sola, solo la imagen.
// Controlado (`index` + `onIndexChange`, para sincronizar con miniaturas) o por su cuenta. Los clics no abren la tarjeta.
export function ProductSlider({ alt = "", iconSize = 22, images = [], index, lazy = false, onIndexChange }) {
  const slides = images.filter(Boolean);
  const [ownIndex, setOwnIndex] = useState(0);
  const touchStart = useRef(null);
  const many = slides.length > 1;
  const current = Math.min(index ?? ownIndex, Math.max(0, slides.length - 1));

  const show = (next) => {
    const wrapped = (next + slides.length) % slides.length;
    if (onIndexChange) onIndexChange(wrapped);
    else setOwnIndex(wrapped);
  };
  const handle = (next) => (event) => {
    event.preventDefault();
    event.stopPropagation();
    show(next);
  };

  return (
    <span
      className="loyalty-slider"
      onTouchEnd={(event) => {
        if (!many || touchStart.current === null) return;
        const delta = event.changedTouches[0].clientX - touchStart.current;
        touchStart.current = null;
        if (Math.abs(delta) > 40) {
          event.preventDefault();
          show(current + (delta < 0 ? 1 : -1));
        }
      }}
      onTouchStart={(event) => {
        touchStart.current = event.touches[0].clientX;
      }}
    >
      <ProductImage
        alt={many ? `${alt} (${current + 1} de ${slides.length})` : alt}
        iconSize={iconSize}
        lazy={lazy}
        src={slides[current]}
      />
      {many ? (
        <>
          <button aria-label="Imagen anterior" className="loyalty-slide-btn is-prev" onClick={handle(current - 1)} type="button">
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button aria-label="Imagen siguiente" className="loyalty-slide-btn is-next" onClick={handle(current + 1)} type="button">
            <ChevronRight size={18} aria-hidden="true" />
          </button>
          <span className="loyalty-slide-dots">
            {slides.map((_, position) => (
              <button
                aria-label={`Ver imagen ${position + 1}`}
                aria-pressed={position === current}
                className={position === current ? "active" : ""}
                key={position}
                onClick={handle(position)}
                type="button"
              />
            ))}
          </span>
        </>
      ) : null}
    </span>
  );
}

// Premios de una entrega (confirmaciones): miniatura y nombre, como en el índice de una revista.
export function ProductList({ products }) {
  if (!products?.length) return null;
  return (
    <ul className="loyalty-products" aria-label="Premios">
      {products.map((product, index) => (
        <li key={`${product.name}-${index}`}>
          <span className="loyalty-cart-thumb">
            <ProductImage iconSize={18} src={product.image_url} />
          </span>
          <span>{product.name}</span>
        </li>
      ))}
    </ul>
  );
}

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
