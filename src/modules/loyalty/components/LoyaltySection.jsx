import { Gift, Home, ListChecks, MapPin, ReceiptText, RefreshCw, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";

import { useLoyaltyCart } from "../hooks/useLoyaltyCart";
import { BLOCKED_MESSAGES, formatDate } from "../loyaltyUtils";
import { getSummary, syncPoints } from "../services/loyaltyService";
import { PointsSummary } from "./PointsSummary";
import { RegionModal } from "./RegionModal";
import { PageHeader } from "../../../shared/components/PageHeader";
import { useAuth } from "../../../shared/context/useAuth";
import { useToast } from "../../../shared/context/useToast";
import { useApiResource } from "../../../shared/hooks/useApiResource";
import { getApiErrorMessage } from "../../../shared/utils/apiErrors";
import { getCountryLocale } from "../../../shared/utils/countryUtils";

import "../loyalty.css";

const TABS = [
  { end: true, icon: Home, label: "Inicio", to: "/app/canje" },
  { icon: Gift, label: "Catálogo", to: "/app/canje/catalogo" },
  { icon: ShoppingCart, isCart: true, label: "Carrito", to: "/app/canje/carrito" },
  { icon: ListChecks, label: "Mis solicitudes", to: "/app/canje/solicitudes" },
  { icon: ReceiptText, label: "Estado de cuenta", to: "/app/canje/estado-de-cuenta" },
];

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
  const data = summary.data;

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

      <nav aria-label="Secciones del canje" className="admin-tabs loyalty-tabs">
        {TABS.map(({ end, icon: Icon, isCart, label, to }) => (
          <NavLink className={({ isActive }) => (isActive ? "admin-tab active" : "admin-tab")} end={end} key={to} to={to}>
            <Icon size={16} aria-hidden="true" />
            {label}
            {isCart && cart.count ? <span className="filter-count">{cart.count}</span> : null}
          </NavLink>
        ))}
      </nav>

      <Outlet context={{ cart, locale, reloadSummary: summary.reload, summary: data }} />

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
