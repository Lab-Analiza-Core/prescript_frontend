import { Gift, Hourglass, Wallet } from "lucide-react";
import { Link } from "react-router-dom";

import { MetricCard } from "../../../shared/components/MetricCard";
import { formatPoints, toNumber } from "../loyaltyUtils";

// Real (CRM2), comprometido (solicitudes) y proyectado (lo que puede canjear).
export function PointsSummary({ locale, points = {} }) {
  const oldReserved = toNumber(points.old_reserved);

  return (
    <section aria-label="Resumen de tus puntos" className="loyalty-points">
      {/* Cada tarjeta lleva a donde se explica su cifra. */}
      <MetricCard
        as={Link}
        className="is-link"
        icon={Wallet}
        label="Tus puntos"
        value={formatPoints(points.real, locale)}
        hint="Ver tus movimientos"
        to="/app/canje/estado-de-cuenta"
      />
      <MetricCard
        as={Link}
        className="is-link"
        to="/app/canje/solicitudes"
        icon={Hourglass}
        tone="copper"
        label="En solicitudes"
        value={formatPoints(points.committed, locale)}
        hint="Reservados en tus solicitudes"
      />
      <MetricCard
        as={Link}
        to="/app/canje/catalogo"
        icon={Gift}
        className="loyalty-points-main is-link"
        label="Disponibles para canjear"
        value={formatPoints(points.projected, locale)}
        hint={oldReserved ? `Incluye ${formatPoints(oldReserved, locale)} reservados en el portal anterior` : "Lo máximo que puedes pedir"}
      />
    </section>
  );
}
