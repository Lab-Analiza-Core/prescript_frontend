import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";

import { StatusBadge } from "../components/LoyaltyParts";
import { BUSINESS_LINES, formatDate, formatPoints, toNumber } from "../loyaltyUtils";
import { listMovements } from "../services/loyaltyService";
import { Pagination } from "../../../shared/components/Pagination";
import { SearchSelect } from "../../../shared/components/SearchSelect";
import { usePagedResource } from "../../../shared/hooks/usePagedResource";

const emptyFilters = { from: "", to: "", type: "" };

// Movimientos de CRM2 (lo que suma y resta en su saldo) y, aparte, lo comprometido en solicitudes.
export function AccountStatement() {
  const { locale, summary } = useOutletContext();
  const [filters, setFilters] = useState(emptyFilters);
  const movements = usePagedResource((page) => listMovements({ ...filters, page }), JSON.stringify(filters));
  const committed = summary.committed_requests || [];
  const setFilter = (field, value) => setFilters((current) => ({ ...current, [field]: value }));

  return (
    <div className="page-stack">
      {committed.length ? (
        <section className="detail-panel loyalty-panel">
          <h2>Puntos en solicitudes</h2>
          <ul className="loyalty-items">
            {committed.map((request) => (
              <li key={request.id}>
                <Link to={`/app/canje/solicitudes/${request.id}`}>{request.number}</Link>
                <StatusBadge status={request.status} />
                <span>{formatPoints(request.points_total, locale)} pts</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="loyalty-filters">
        <label>
          Desde
          <input max={filters.to || undefined} onChange={(event) => setFilter("from", event.target.value)} type="date" value={filters.from} />
        </label>
        <label>
          Hasta
          <input min={filters.from || undefined} onChange={(event) => setFilter("to", event.target.value)} type="date" value={filters.to} />
        </label>
        <label>
          Tipo
          <SearchSelect aria-label="Tipo de movimiento" onChange={(event) => setFilter("type", event.target.value)} value={filters.type}>
            <option value="">Todos</option>
            <option value="in">Entradas</option>
            <option value="out">Salidas</option>
          </SearchSelect>
        </label>
      </div>

      {movements.error ? <p className="form-error" role="alert">No se pudo cargar tu estado de cuenta.</p> : null}

      <div className="table-panel">
        <div className="table-row table-head loyalty-movement-row">
          <span>Fecha</span>
          <span>Concepto</span>
          <span>Línea</span>
          <span>Puntos</span>
        </div>
        {movements.isLoading && !movements.data ? <div className="empty-state">Cargando movimientos</div> : null}
        {movements.data && !movements.data.length ? <div className="empty-state">Sin movimientos en este periodo.</div> : null}
        {(movements.data || []).map((movement) => {
          const amount = toNumber(movement.amount);
          return (
            <article className="table-row loyalty-movement-row" key={movement.id}>
              <span>{formatDate(movement.occurred_at, locale)}</span>
              <span>
                {movement.concept}
                {movement.order ? <small> · Orden {movement.order}</small> : null}
              </span>
              <span>{BUSINESS_LINES[movement.business_line] || "—"}</span>
              <strong className={amount < 0 ? "loyalty-amount out" : "loyalty-amount in"}>
                {amount > 0 ? "+" : ""}
                {formatPoints(amount, locale)}
              </strong>
            </article>
          );
        })}
        <Pagination isLoading={movements.isLoading} onPageChange={movements.setPage} page={movements.page} total={movements.total} />
      </div>
    </div>
  );
}
