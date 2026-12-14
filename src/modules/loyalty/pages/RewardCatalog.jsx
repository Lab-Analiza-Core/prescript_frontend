import { BookOpen, Search, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";

import { RewardCard } from "../components/RewardCard";
import { listCategories, listRewards } from "../services/loyaltyService";
import { Pagination } from "../../../shared/components/Pagination";
import { useApiResource } from "../../../shared/hooks/useApiResource";
import { PAGE_SIZE } from "../../../shared/components/Pagination";
import { usePagedResource } from "../../../shared/hooks/usePagedResource";

const SEARCH_DELAY_MS = 350;

export function RewardCatalog() {
  const { locale, summary } = useOutletContext();
  const [params, setParams] = useSearchParams();
  const category = params.get("categoria") || "";
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [onlyAffordable, setOnlyAffordable] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const categories = useApiResource(listCategories, "categories");
  const rewards = usePagedResource(
    (page) => listRewards({ affordable: onlyAffordable, category, page, q: search }),
    `${search}|${category}|${onlyAffordable}`,
  );

  const setCategory = (value) => setParams(value ? { categoria: value } : {}, { replace: true });
  const categoryList = categories.data || [];
  const hasFilters = Boolean(searchInput || category || onlyAffordable);
  const issueDate = new Date();
  const issueLabel = issueDate.toLocaleDateString(locale, { month: "long", year: "numeric" });
  const activeCategory = categoryList.find((item) => String(item.id) === category);
  // La portada solo tiene sentido al hojear: primera página y sin búsqueda.
  const showCover = rewards.page === 1 && !search && (rewards.data || []).length > 2;
  const clearFilters = () => {
    setSearchInput("");
    setOnlyAffordable(false);
    setCategory("");
  };

  return (
    <div className="page-stack loyalty-magazine">
      {/* Portada de la revista: edición del mes, título y cuántos premios trae. */}
      <header className="magazine-masthead">
        <div className="magazine-masthead-top">
          <span>Revista de premios</span>
          <span>Edición de {issueLabel}</span>
          <span>N.º {String(issueDate.getMonth() + 1).padStart(2, "0")}</span>
        </div>
        <h2>
          {activeCategory ? activeCategory.name : "Catálogo"}
          <em>{activeCategory ? " · sección" : " de premios"}</em>
        </h2>
        <p>Hojéalo con calma: cada página es un premio que puedes canjear con tus puntos.</p>
      </header>

      <div className="loyalty-filters">
        <div className="toolbar">
          <Search size={18} aria-hidden="true" />
          <input
            aria-label="Buscar premio"
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Buscar premio"
            type="search"
            value={searchInput}
          />
        </div>
        <button
          aria-pressed={onlyAffordable}
          className={onlyAffordable ? "loyalty-switch active" : "loyalty-switch"}
          onClick={() => setOnlyAffordable((value) => !value)}
          type="button"
        >
          <span className="loyalty-switch-track" aria-hidden="true">
            <span />
          </span>
          <Sparkles size={16} aria-hidden="true" />
          Solo lo que me alcanza
        </button>
      </div>

      {/* Categorías de un toque: la activa queda marcada y se puede volver a "Todas". */}
      {categoryList.length ? (
        <nav aria-label="Secciones del catálogo" className="magazine-index">
          <span className="magazine-index-title">
            <BookOpen size={15} aria-hidden="true" />
            En esta edición
          </span>
          <div className="loyalty-category-bar" role="group">
            <button aria-pressed={!category} className={!category ? "magazine-section active" : "magazine-section"} onClick={() => setCategory("")} type="button">
              <span>00</span>
              Todo
            </button>
            {categoryList.map((item, index) => {
              const active = String(item.id) === category;
              return (
                <button aria-pressed={active} className={active ? "magazine-section active" : "magazine-section"} key={item.id} onClick={() => setCategory(active ? "" : String(item.id))} type="button">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {item.name}
                </button>
              );
            })}
          </div>
        </nav>
      ) : null}

      <div className="loyalty-results" aria-live="polite">
        <span>
          {rewards.data ? (
            <>
              <strong>{rewards.total}</strong> {rewards.total === 1 ? "premio" : "premios"}
            </>
          ) : (
            "Buscando premios"
          )}
        </span>
        {hasFilters ? (
          <button className="link-action" onClick={clearFilters} type="button">
            <X size={14} aria-hidden="true" />
            Quitar filtros
          </button>
        ) : null}
      </div>

      {rewards.error ? <p className="form-error" role="alert">No se pudo cargar el catálogo.</p> : null}
      {rewards.isLoading && !rewards.data ? <div className="empty-state">Cargando premios</div> : null}
      {rewards.data && !rewards.data.length ? <div className="empty-state">Ningún premio coincide con la búsqueda.</div> : null}

      <div className={rewards.isLoading && rewards.data ? "catalog-grid loyalty-grid is-refreshing" : "catalog-grid loyalty-grid"}>
        {(rewards.data || []).map((reward, index) => (
          <RewardCard
            isCover={showCover && index === 0}
            key={reward.id}
            locale={locale}
            page={(rewards.page - 1) * PAGE_SIZE + index + 1}
            projected={summary.points?.projected}
            reward={reward}
          />
        ))}
      </div>

      <Pagination isLoading={rewards.isLoading} onPageChange={rewards.setPage} page={rewards.page} total={rewards.total} />
    </div>
  );
}
