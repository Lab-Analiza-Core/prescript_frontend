import { Gift } from "lucide-react";
import { Link } from "react-router-dom";

import { rewardPrice, toNumber } from "../loyaltyUtils";
import { PointsPrice, PointsProgress } from "./LoyaltyParts";

// Tarjeta de premio para el catálogo y los carruseles. `projected` dice cuánto le falta (barra de avance).
// En el catálogo-revista: `isCover` lo muestra como portada (doble espacio) y `page` como número de página.
export function RewardCard({ isCover = false, locale, page, projected, reward }) {
  const isSoldOut = toNumber(reward.available) <= 0;
  const classes = ["loyalty-reward", isSoldOut ? "is-sold-out" : "", isCover ? "is-cover" : ""].filter(Boolean).join(" ");

  return (
    <Link className={classes} to={`/app/canje/premio/${reward.id}`}>
      {isCover ? <span className="loyalty-cover-flag">En portada</span> : null}
      <span className="loyalty-reward-media">
        {reward.image_url ? <img alt="" loading="lazy" src={reward.image_url} /> : <Gift size={30} aria-hidden="true" />}
        {reward.is_new ? <em className="loyalty-tag">Nuevo</em> : null}
        {isSoldOut ? <em className="loyalty-tag is-muted">Agotado</em> : null}
        <span className="loyalty-reward-cta" aria-hidden="true">Ver premio</span>
      </span>
      <span className="loyalty-reward-body">
        {reward.category?.name ? <small>{reward.category.name}</small> : null}
        <strong>{reward.name}</strong>
        {isCover && reward.description ? <span className="loyalty-cover-lead">{reward.description}</span> : null}
        <PointsPrice locale={locale} reward={reward} />
        {isSoldOut ? (
          <span className="loyalty-reward-note muted">Agotado por ahora</span>
        ) : (
          <PointsProgress compact={!isCover} locale={locale} price={rewardPrice(reward)} projected={projected} />
        )}
        {page ? <span className="loyalty-page-number">p. {String(page).padStart(2, "0")}</span> : null}
      </span>
    </Link>
  );
}
