import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";

import { RewardCard } from "../components/RewardCard";
import { listCategories, listRewards } from "../services/loyaltyService";
import { Pagination } from "../../../shared/components/Pagination";
import { SearchSelect } from "../../../shared/components/SearchSelect";
import { useApiResource } from "../../../shared/hooks/useApiResource";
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

  return (
    <div className="page-stack">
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
        <SearchSelect aria-label="Categoría" onChange={(event) => setCategory(event.target.value)} value={category}>
          <option value="">Todas las categorías</option>
          {(categories.data || []).map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </SearchSelect>
        <label className="loyalty-check">
          <input checked={onlyAffordable} onChange={(event) => setOnlyAffordable(event.target.checked)} type="checkbox" />
          Solo lo que me alcanza
        </label>
      </div>

      {rewards.error ? <p className="form-error" role="alert">No se pudo cargar el catálogo.</p> : null}
      {rewards.isLoading && !rewards.data ? <div className="empty-state">Cargando premios</div> : null}
      {rewards.data && !rewards.data.length ? <div className="empty-state">Ningún premio coincide con la búsqueda.</div> : null}

      <div className="catalog-grid loyalty-grid">
        {(rewards.data || []).map((reward) => (
          <RewardCard key={reward.id} locale={locale} projected={summary.points?.projected} reward={reward} />
        ))}
      </div>

      <Pagination isLoading={rewards.isLoading} onPageChange={rewards.setPage} page={rewards.page} total={rewards.total} />
    </div>
  );
}
