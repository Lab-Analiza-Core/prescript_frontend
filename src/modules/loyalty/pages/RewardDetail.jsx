import { ArrowLeft, Gift, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";

import { PointsPrice, QuantityStepper } from "../components/LoyaltyParts";
import { formatPoints, maxQuantity, pointsMissing, rewardPrice } from "../loyaltyUtils";
import { getReward } from "../services/loyaltyService";
import { SearchSelect } from "../../../shared/components/SearchSelect";
import { useToast } from "../../../shared/context/useToast";
import { useApiResource } from "../../../shared/hooks/useApiResource";

export function RewardDetail() {
  const { rewardId } = useParams();
  const { cart, locale, summary } = useOutletContext();
  const { showToast } = useToast();
  const reward = useApiResource(() => getReward(rewardId), rewardId);
  const [imageIndex, setImageIndex] = useState(0);
  const [attributes, setAttributes] = useState({});
  const [quantity, setQuantity] = useState(1);
  const data = reward.data;

  if (reward.error) {
    return (
      <p className="form-error" role="alert">
        No se pudo cargar el premio. <Link to="/app/canje/catalogo">Volver al catálogo</Link>
      </p>
    );
  }
  if (!data) return <div className="empty-state">Cargando premio</div>;

  const images = data.images?.length ? data.images : data.image_url ? [{ url: data.image_url }] : [];
  const limit = maxQuantity(data);
  const missing = pointsMissing(rewardPrice(data) * quantity, summary.points?.projected);
  const pendingAttributes = (data.attributes || []).filter((attribute) => !attributes[attribute.name]);

  const addToCart = () => {
    cart.add(data, quantity, attributes);
    showToast(`${data.name} agregado al carrito.`, "success");
  };

  return (
    <div className="page-stack">
      <Link className="link-action loyalty-back" to="/app/canje/catalogo">
        <ArrowLeft size={15} aria-hidden="true" />
        Catálogo
      </Link>

      <article className="detail-panel loyalty-reward-detail">
        <div className="loyalty-gallery">
          <div className="loyalty-gallery-main">
            {images.length ? <img alt={data.name} src={images[imageIndex]?.url} /> : <Gift size={48} aria-hidden="true" />}
          </div>
          {images.length > 1 ? (
            <div className="loyalty-gallery-thumbs">
              {images.map((image, index) => (
                <button
                  aria-label={`Imagen ${index + 1}`}
                  aria-pressed={index === imageIndex}
                  className={index === imageIndex ? "active" : ""}
                  key={image.url}
                  onClick={() => setImageIndex(index)}
                  type="button"
                >
                  <img alt="" src={image.url} />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="loyalty-reward-info">
          {data.category?.name ? <span className="eyebrow">{data.category.name}</span> : null}
          <h2>{data.name}</h2>
          <PointsPrice locale={locale} reward={data} />
          {data.description ? <p>{data.description}</p> : null}

          {(data.attributes || []).map((attribute) => (
            <label key={attribute.id}>
              {attribute.name}
              <SearchSelect
                aria-label={attribute.name}
                onChange={(event) => setAttributes((current) => ({ ...current, [attribute.name]: event.target.value }))}
                value={attributes[attribute.name] || ""}
              >
                <option value="">Elige {attribute.name.toLowerCase()}</option>
                {attribute.values.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </SearchSelect>
            </label>
          ))}

          {limit ? (
            <div className="loyalty-buy">
              <QuantityStepper max={limit} onChange={setQuantity} value={Math.min(quantity, limit)} />
              <button className="primary-action" disabled={pendingAttributes.length > 0} onClick={addToCart} type="button">
                <ShoppingCart size={18} aria-hidden="true" />
                Agregar al carrito
              </button>
            </div>
          ) : (
            <p className="form-notice">Este premio está agotado por ahora.</p>
          )}
          {limit && missing ? <p className="loyalty-hint">Te faltan {formatPoints(missing, locale)} puntos para esta cantidad.</p> : null}
          {cart.count ? (
            <Link className="link-action" to="/app/canje/carrito">
              Ver carrito ({cart.count})
            </Link>
          ) : null}
        </div>
      </article>
    </div>
  );
}
