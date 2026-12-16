import { ArrowLeft, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";

import { AttributePicker, PointsPrice, PointsProgress, ProductSlider, QuantityStepper } from "../components/LoyaltyParts";
import { formatPoints, maxQuantity, pointsMissing, rewardPrice } from "../loyaltyUtils";
import { getReward } from "../services/loyaltyService";
import { useApiResource } from "../../../shared/hooks/useApiResource";

const MAX_GALLERY_IMAGES = 3;

export function RewardDetail() {
  const { rewardId } = useParams();
  const { addToCart: addLine, cart, locale, openCart, summary } = useOutletContext();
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

  // Hasta 3 imágenes por premio (las que permite el Catálogo de Interactive Core), la principal primero.
  const images = data.images?.length ? data.images.slice(0, MAX_GALLERY_IMAGES) : data.image_url ? [{ url: data.image_url }] : [];
  const limit = maxQuantity(data);
  const safeQuantity = limit ? Math.min(quantity, limit) : quantity;
  const totalPoints = rewardPrice(data) * safeQuantity;
  const missing = pointsMissing(totalPoints, summary.points?.projected);
  const pendingAttributes = (data.attributes || []).filter((attribute) => !attributes[attribute.name]);

  const addToCart = () => addLine(data, safeQuantity, attributes);

  return (
    <div className="page-stack">
      <Link className="link-action loyalty-back" to="/app/canje/catalogo">
        <ArrowLeft size={15} aria-hidden="true" />
        Catálogo
      </Link>

      <article className="detail-panel loyalty-reward-detail">
        <div className="loyalty-gallery">
          <div className="loyalty-gallery-main">
            <ProductSlider
              alt={data.name}
              iconSize={48}
              images={images.map((image) => image.url)}
              index={imageIndex}
              onIndexChange={setImageIndex}
            />
          </div>
          {images.length > 1 ? (
            <div className="loyalty-gallery-thumbs">
              {images.map((image, index) => (
                <button
                  aria-label={`Imagen ${index + 1}`}
                  aria-pressed={index === imageIndex}
                  className={index === imageIndex ? "active" : ""}
                  key={index}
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
            <AttributePicker
              attribute={attribute}
              key={attribute.id}
              onChange={(value) => setAttributes((current) => ({ ...current, [attribute.name]: value }))}
              value={attributes[attribute.name] || ""}
            />
          ))}

          {limit ? (
            <div className="loyalty-buy-box">
              <div className="loyalty-buy-total">
                <span>Total</span>
                <strong>{formatPoints(totalPoints, locale)} pts</strong>
              </div>
              <PointsProgress locale={locale} price={totalPoints} projected={summary.points?.projected} />
              <div className="loyalty-buy">
                <QuantityStepper max={limit} onChange={setQuantity} value={safeQuantity} />
                <button className="primary-action" disabled={pendingAttributes.length > 0} onClick={addToCart} type="button">
                  <ShoppingCart size={18} aria-hidden="true" />
                  Agregar al carrito
                </button>
              </div>
              {pendingAttributes.length ? (
                <p className="loyalty-hint">Elige {pendingAttributes.map((attribute) => attribute.name.toLowerCase()).join(" y ")} para agregarlo.</p>
              ) : null}
              {missing ? <p className="loyalty-hint">Puedes agregarlo igual; el carrito te dirá si te alcanza al confirmar.</p> : null}
            </div>
          ) : (
            <p className="form-notice">Este premio está agotado por ahora.</p>
          )}
          {cart.count ? (
            <button className="link-action loyalty-open-cart" onClick={openCart} type="button">
              Ver carrito ({cart.count})
            </button>
          ) : null}
        </div>
      </article>
    </div>
  );
}
