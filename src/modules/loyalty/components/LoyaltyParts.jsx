import { Minus, Plus, X } from "lucide-react";
import { createPortal } from "react-dom";

import { formatPoints, getStatus, rewardPrice } from "../loyaltyUtils";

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
