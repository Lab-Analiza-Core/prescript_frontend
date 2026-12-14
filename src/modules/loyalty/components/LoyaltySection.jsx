import { Gift, LayoutGrid, ListChecks, MapPin, ReceiptText, RefreshCw, Sparkles } from "lucide-react";
import { useCallback, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";

import { useLoyaltyCart } from "../hooks/useLoyaltyCart";
import { BLOCKED_MESSAGES, formatDate } from "../loyaltyUtils";
import { getSummary, syncPoints } from "../services/loyaltyService";
import { CartDrawer } from "./CartDrawer";
import { PointsSummary } from "./PointsSummary";
import { RegionModal } from "./RegionModal";
import { PageHeader } from "../../../shared/components/PageHeader";
import { useAuth } from "../../../shared/context/useAuth";
import { useToast } from "../../../shared/context/useToast";
import { useApiResource } from "../../../shared/hooks/useApiResource";
import { getApiErrorMessage } from "../../../shared/utils/apiErrors";
import { getCountryLocale } from "../../../shared/utils/countryUtils";

import "../loyalty.css";

// Tres secciones claras. "Premios" agrupa destacados, catálogo y la ficha de cada premio.
const SECTIONS = [
  { icon: Gift, key: "premios", label: "Premios", hint: "Elige y canjea", match: ["/app/canje", "/app/canje/catalogo", "/app/canje/premio", "/app/canje/carrito"], to: "/app/canje" },
  { icon: ListChecks, key: "solicitudes", label: "Mis solicitudes", hint: "Sigue tus pedidos", match: ["/app/canje/solicitudes"], to: "/app/canje/solicitudes" },
  { icon: ReceiptText, key: "movimientos", label: "Movimientos", hint: "Tu estado de cuenta", match: ["/app/canje/estado-de-cuenta"], to: "/app/canje/estado-de-cuenta" },
];

const sectionFor = (pathname) => {
  const path = pathname.replace(/\/+$/, "");
  const found = [...SECTIONS].reverse().find((section) => section.match.some((prefix) => (prefix === "/app/canje" ? path === prefix : path.startsWith(prefix))));
  return found?.key || "premios";
};

const REGION_LATER_KEY = "prescript_loyalty_region_later";

const readRegionLater = () => {
  try {
    return window.sessionStorage.getItem(REGION_LATER_KEY) === "1";
  } catch {
    return false;
  }
};

const unavailableMessage = (error) =>
  error?.response?.status === 403
    ? "Tu usuario no participa en el canje de puntos. Solo las secretarias registradas en Interactive Core acumulan puntos."
    : getApiErrorMessage(error, "El canje de puntos no está disponible en este momento.");

// Marco de la sección: lee el resumen una vez y lo comparte con cada pantalla por el contexto del Outlet.
export function LoyaltySection() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const locale = getCountryLocale(user?.country);
  const summary = useApiResource(getSummary, "summary");
  const cart = useLoyaltyCart(user?.id);
  const [isSyncing, setIsSyncing] = useState(false);
  const [regionPrompt, setRegionPrompt] = useState(() => (readRegionLater() ? "closed" : "auto"));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartBump, setCartBump] = useState(0);
  const location = useLocation();
  const data = summary.data;
  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  // Agregar abre el carrito flotante: se ve al momento qué se guardó y cuánto suma.
  const addToCart = useCallback(
    (reward, quantity, attributes) => {
      cart.add(reward, quantity, attributes);
      setCartBump((value) => value + 1);
      setIsCartOpen(true);
    },
    [cart],
  );
  const isCheckout = location.pathname.startsWith("/app/canje/carrito");
  const section = sectionFor(location.pathname);

  if (summary.error) {
    return (
      <div className="page-stack">
        <PageHeader eyebrow="Canje de puntos" title="Tus puntos" />
        <p className="form-error" role="alert">{unavailableMessage(summary.error)}</p>
      </div>
    );
  }
  if (!data) return <div className="empty-state">Cargando tus puntos</div>;

  const sync = async () => {
    setIsSyncing(true);
    try {
      await syncPoints();
      summary.reload();
      showToast("Puntos actualizados.", "success");
    } catch (error) {
      showToast(getApiErrorMessage(error, "No se pudieron actualizar tus puntos."), "error");
    } finally {
      setIsSyncing(false);
    }
  };

  const closeRegion = () => {
    setRegionPrompt("closed");
    try {
      window.sessionStorage.setItem(REGION_LATER_KEY, "1");
    } catch {
      // Sin almacenamiento vuelve a preguntar en la próxima pantalla.
    }
  };

  const showRegion = !data.region && regionPrompt !== "closed";
  const blockedMessage = BLOCKED_MESSAGES[data.blocked_reason] || "";
  const readAt = data.last_synced_at ? formatDate(data.last_synced_at, locale, true) : "";

  return (
    <div className="page-stack loyalty-page">
      <PageHeader
        actions={
          <>
            {/* La secretaria elige su región solo la primera vez; después la cambia su coordinadora. */}
            {data.region ? (
              <span className="secondary-action compact loyalty-region" title="Tu región la cambia tu coordinadora">
                <MapPin size={17} aria-hidden="true" />
                {data.region.name}
              </span>
            ) : (
              <button className="secondary-action compact" onClick={() => setRegionPrompt("open")} type="button">
                <MapPin size={17} aria-hidden="true" />
                Elegir región
              </button>
            )}
            {data.source_mode === "excel" ? null : (
              <button
                className="primary-action compact"
                disabled={!data.can_sync || isSyncing}
                onClick={sync}
                title={data.sync_available_at ? `Podrás actualizar de nuevo el ${formatDate(data.sync_available_at, locale, true)}` : ""}
                type="button"
              >
                <RefreshCw size={17} aria-hidden="true" />
                {isSyncing ? "Actualizando" : "Actualizar puntos"}
              </button>
            )}
          </>
        }
        eyebrow="Canje de puntos"
        title="Tus puntos"
      >
        {readAt ? `Puntos actualizados al ${readAt}.` : "Todavía no se leyeron tus puntos."}
      </PageHeader>

      <PointsSummary locale={locale} points={data.points} />

      {blockedMessage ? (
        <p className="form-notice" role="status">
          {blockedMessage}
        </p>
      ) : null}

      <nav aria-label="Secciones del canje" className="loyalty-nav">
        {SECTIONS.map(({ hint, icon: Icon, key, label, to }) => {
          const active = section === key;
          const badge = key === "solicitudes" && data.open_requests ? `${data.open_requests} de ${data.max_open_requests}` : null;
          return (
            <Link aria-current={active ? "page" : undefined} className={active ? "loyalty-nav-item active" : "loyalty-nav-item"} key={key} to={to}>
              <span className="loyalty-nav-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <span className="loyalty-nav-copy">
                <strong>{label}</strong>
                <small>{badge ? `${badge} abiertas` : hint}</small>
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Dentro de Premios: destacados o catálogo completo, sin salir de la sección. */}
      {section === "premios" && !isCheckout && !location.pathname.includes("/premio/") ? (
        <div aria-label="Ver premios" className="loyalty-subnav" role="group">
          <NavLink className={({ isActive }) => (isActive ? "active" : "")} end to="/app/canje">
            <Sparkles size={15} aria-hidden="true" />
            Destacados
          </NavLink>
          <NavLink className={({ isActive }) => (isActive ? "active" : "")} to="/app/canje/catalogo">
            <LayoutGrid size={15} aria-hidden="true" />
            Catálogo completo
          </NavLink>
        </div>
      ) : null}

      <Outlet context={{ addToCart, cart, locale, openCart, reloadSummary: summary.reload, summary: data }} />

      <CartDrawer
        bump={cartBump}
        cart={cart}
        isOpen={isCartOpen}
        locale={locale}
        onClose={closeCart}
        onOpen={openCart}
        projected={data.points?.projected}
        showButton={!isCheckout}
      />

      {showRegion ? (
        <RegionModal
          onClose={closeRegion}
          onSaved={() => {
            setRegionPrompt("closed");
            summary.reload();
          }}
          suggested={data.suggested_region}
        />
      ) : null}
    </div>
  );
}
