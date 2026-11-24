import { Link, useOutletContext } from "react-router-dom";

import { RewardCard } from "../components/RewardCard";
import { RewardCarousel } from "../components/RewardCarousel";
import { bannerPath } from "../loyaltyUtils";
import { getHome } from "../services/loyaltyService";
import { useApiResource } from "../../../shared/hooks/useApiResource";

function Banner({ banner }) {
  const path = bannerPath(banner);
  const content = (
    <>
      <img alt="" loading="lazy" src={banner.image_url} />
      {banner.title ? <span>{banner.title}</span> : null}
    </>
  );
  return path ? (
    <Link className="loyalty-banner" to={path}>
      {content}
    </Link>
  ) : (
    <div className="loyalty-banner">{content}</div>
  );
}

// Inicio del canje: banners, carruseles configurados en Interactive Core y accesos a categorías.
export function LoyaltyHome() {
  const { locale, summary } = useOutletContext();
  const home = useApiResource(getHome, "home");
  const { banners = [], carousels = [], categories = [] } = home.data || {};
  const visibleCarousels = carousels.filter((carousel) => carousel.rewards?.length);

  if (home.error) return <p className="form-error" role="alert">No se pudo cargar el inicio del canje.</p>;
  if (!home.data) return <div className="empty-state">Cargando premios</div>;

  return (
    <div className="page-stack">
      {banners.length ? (
        <RewardCarousel title="Destacados">
          {banners.map((banner) => (
            <Banner banner={banner} key={banner.id} />
          ))}
        </RewardCarousel>
      ) : null}

      {visibleCarousels.map((carousel) => (
        <RewardCarousel key={carousel.id} title={carousel.title}>
          {carousel.rewards.map((reward) => (
            <RewardCard key={reward.id} locale={locale} projected={summary.points?.projected} reward={reward} />
          ))}
        </RewardCarousel>
      ))}

      {categories.length ? (
        <section aria-label="Categorías" className="loyalty-categories">
          <h2>Categorías</h2>
          <div>
            {categories.map((category) => (
              <Link className="loyalty-chip" key={category.id} to={`/app/canje/catalogo?categoria=${category.id}`}>
                {category.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {!banners.length && !visibleCarousels.length ? (
        <div className="empty-state">
          Todavía no hay premios publicados. <Link to="/app/canje/catalogo">Ver el catálogo</Link>
        </div>
      ) : null}
    </div>
  );
}
