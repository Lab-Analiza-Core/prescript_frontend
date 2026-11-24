import { Gift } from "lucide-react";
import { Link } from "react-router-dom";

import { formatPoints, pointsMissing, rewardPrice, toNumber } from "../loyaltyUtils";
import { PointsPrice } from "./LoyaltyParts";

// Tarjeta de premio para el catálogo y los carruseles. `projected` dice si le alcanza.
export function RewardCard({ locale, projected, reward }) {
  const missing = pointsMissing(rewardPrice(reward), projected);
  const isSoldOut = toNumber(reward.available) <= 0;
  const note = isSoldOut ? "Agotado" : missing ? `Te faltan ${formatPoints(missing, locale)} pts` : "Te alcanza";

  return (
    <Link className="loyalty-reward" to={`/app/canje/premio/${reward.id}`}>
      <span className="loyalty-reward-media">
        {reward.image_url ? <img alt="" loading="lazy" src={reward.image_url} /> : <Gift size={30} aria-hidden="true" />}
        {reward.is_new ? <em className="loyalty-tag">Nuevo</em> : null}
      </span>
      <span className="loyalty-reward-body">
        {reward.category?.name ? <small>{reward.category.name}</small> : null}
        <strong>{reward.name}</strong>
        <PointsPrice locale={locale} reward={reward} />
        <span className={isSoldOut || missing ? "loyalty-reward-note muted" : "loyalty-reward-note"}>{note}</span>
      </span>
    </Link>
  );
}
