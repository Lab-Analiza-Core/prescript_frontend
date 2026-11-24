import { formatPoints, toNumber } from "../loyaltyUtils";

// Real (CRM2), comprometido (solicitudes) y proyectado (lo que puede canjear).
export function PointsSummary({ locale, points = {} }) {
  const oldReserved = toNumber(points.old_reserved);

  return (
    <section aria-label="Resumen de tus puntos" className="loyalty-points">
      <article className="metric-card">
        <span>Tus puntos</span>
        <strong>{formatPoints(points.real, locale)}</strong>
        <small>Saldo en CRM2</small>
      </article>
      <article className="metric-card">
        <span>En solicitudes</span>
        <strong>{formatPoints(points.committed, locale)}</strong>
        <small>Se descuentan al preparar tu premio</small>
      </article>
      <article className="metric-card loyalty-points-main">
        <span>Disponibles para canjear</span>
        <strong>{formatPoints(points.projected, locale)}</strong>
        <small>{oldReserved ? `Incluye ${formatPoints(oldReserved, locale)} reservados en el portal anterior` : "Lo máximo que puedes pedir"}</small>
      </article>
    </section>
  );
}
