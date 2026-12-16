import { ArrowRight, Gift, ShoppingCart, Trash2, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";

import { cartPayload, describeAttributes, formatPoints, toNumber } from "../loyaltyUtils";
import { validateCart } from "../services/loyaltyService";
import { ProductImage, QuantityStepper } from "./LoyaltyParts";

const REFRESH_DELAY_MS = 400;

// Carrito flotante: un botón fijo abajo a la derecha (con cantidad y total) que abre un panel lateral.
// El total es una estimación con los precios guardados; el paso de confirmación lo valida con Interactive Core.
export function CartDrawer({ bump, cart, isOpen, locale, onClose, onOpen, projected, showButton }) {
  const navigate = useNavigate();
  const closeRef = useRef(null);
  const total = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const available = Math.max(0, toNumber(projected));
  const usedPercent = available ? Math.min(100, Math.round((total / available) * 100)) : 100;
  const overBudget = total > available;
  const { syncImages } = cart;
  const payloadKey = JSON.stringify(cartPayload(cart.items));

  // Al abrir, trae de Interactive Core la imagen actual de cada premio (las líneas guardadas pueden ser viejas).
  useEffect(() => {
    if (!isOpen || payloadKey === "[]") return undefined;
    let isActive = true;
    const timer = setTimeout(() => {
      validateCart(JSON.parse(payloadKey))
        .then((data) => isActive && syncImages(data?.items))
        .catch(() => {});
    }, REFRESH_DELAY_MS);
    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [isOpen, payloadKey, syncImages]);

  // Escape cierra; al abrir, el foco va al botón de cerrar y la página de fondo no se desplaza.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  const goToCheckout = () => {
    onClose();
    navigate("/app/canje/carrito");
  };

  const goToCatalog = () => {
    onClose();
    navigate("/app/canje/catalogo");
  };

  return createPortal(
    <>
      {showButton && !isOpen ? (
        <button
          aria-label={`Abrir carrito: ${cart.count} ${cart.count === 1 ? "premio" : "premios"}`}
          className={`cart-fab${cart.count ? " has-items" : ""}`}
          key={bump}
          onClick={onOpen}
          type="button"
        >
          <span className="cart-fab-icon">
            <ShoppingCart size={22} aria-hidden="true" />
            {cart.count ? <span className="cart-fab-count">{cart.count}</span> : null}
          </span>
          {cart.count ? (
            <span className="cart-fab-copy">
              <small>Tu carrito</small>
              <strong>{formatPoints(total, locale)} pts</strong>
            </span>
          ) : null}
        </button>
      ) : null}

      {/* inert: cerrado, nada del panel recibe foco ni lo leen los lectores de pantalla. */}
      <div className={`cart-drawer-layer${isOpen ? " is-open" : ""}`} inert={!isOpen}>
        <button aria-label="Cerrar carrito" className="cart-drawer-backdrop" onClick={onClose} tabIndex={-1} type="button" />
        <aside aria-label="Tu carrito" aria-modal="true" className="cart-drawer" role="dialog">
          <header className="cart-drawer-header">
            <div>
              <span className="eyebrow">Canje de puntos</span>
              <h2>
                Tu carrito <small>{cart.count ? `(${cart.count})` : ""}</small>
              </h2>
            </div>
            <button aria-label="Cerrar carrito" className="icon-button" onClick={onClose} ref={closeRef} type="button">
              <X size={19} aria-hidden="true" />
            </button>
          </header>

          {cart.items.length ? (
            <ul className="cart-drawer-items">
              {cart.items.map((item) => (
                <li className="cart-drawer-item" key={item.key}>
                  <span className="loyalty-cart-thumb">
                    <ProductImage iconSize={20} src={item.image_url} />
                  </span>
                  <div className="cart-drawer-copy">
                    <strong>{item.name}</strong>
                    {describeAttributes(item.attributes) ? <small>{describeAttributes(item.attributes)}</small> : null}
                    <span>{formatPoints(item.price * item.quantity, locale)} pts</span>
                  </div>
                  <div className="cart-drawer-controls">
                    <QuantityStepper max={item.limit} onChange={(value) => cart.setQuantity(item.key, value)} value={item.quantity} />
                    <button aria-label={`Quitar ${item.name}`} className="link-action cart-drawer-remove" onClick={() => cart.setQuantity(item.key, 0)} type="button">
                      <Trash2 size={14} aria-hidden="true" />
                      Quitar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="cart-drawer-empty">
              <span className="loyalty-empty-icon" aria-hidden="true">
                <ShoppingCart size={28} />
              </span>
              <strong>Tu carrito está vacío</strong>
              <p>Los premios que agregues se guardan aquí mientras sigues viendo el catálogo.</p>
              <button className="secondary-action" onClick={goToCatalog} type="button">
                <Gift size={17} aria-hidden="true" />
                Ver el catálogo
              </button>
            </div>
          )}

          {cart.items.length ? (
            <footer className="cart-drawer-footer">
              <div className={overBudget ? "loyalty-budget is-over" : "loyalty-budget"}>
                <div className="loyalty-budget-head">
                  <span>Usas de tus puntos disponibles</span>
                  <strong>{usedPercent}%</strong>
                </div>
                <span className="loyalty-progress-track" role="presentation">
                  <span className="loyalty-progress-fill" style={{ width: `${usedPercent}%` }} />
                </span>
                <small>
                  {overBudget
                    ? `Te pasas por ${formatPoints(total - available, locale)} pts: quita algún premio.`
                    : `Te quedarán ${formatPoints(available - total, locale)} pts disponibles.`}
                </small>
              </div>
              <div className="cart-drawer-total">
                <span>Total</span>
                <strong>{formatPoints(total, locale)} pts</strong>
              </div>
              <button className="primary-action" onClick={goToCheckout} type="button">
                Continuar con la solicitud
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <button className="link-action cart-drawer-keep" onClick={onClose} type="button">
                Seguir viendo premios
              </button>
            </footer>
          ) : null}
        </aside>
      </div>
    </>,
    document.body,
  );
}
