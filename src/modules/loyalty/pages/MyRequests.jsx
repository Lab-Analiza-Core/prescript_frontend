import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";

import { StatusBadge } from "../components/LoyaltyParts";
import { REQUEST_STATUS, formatDate, formatPoints } from "../loyaltyUtils";
import { listRequests } from "../services/loyaltyService";
import { Pagination } from "../../../shared/components/Pagination";
import { SearchSelect } from "../../../shared/components/SearchSelect";
import { usePagedResource } from "../../../shared/hooks/usePagedResource";

export function MyRequests() {
  const { locale } = useOutletContext();
  const [status, setStatus] = useState("");
  const requests = usePagedResource((page) => listRequests({ page, status }), status);

  return (
    <div className="page-stack">
      <div className="loyalty-filters">
        <SearchSelect aria-label="Filtrar por estado" onChange={(event) => setStatus(event.target.value)} value={status}>
          <option value="">Todos los estados</option>
          {Object.entries(REQUEST_STATUS).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SearchSelect>
      </div>

      {requests.error ? <p className="form-error" role="alert">No se pudieron cargar tus solicitudes.</p> : null}

      <div className="table-panel">
        <div className="table-row table-head loyalty-request-row">
          <span>Solicitud</span>
          <span>Fecha</span>
          <span>Estado</span>
          <span>Puntos</span>
        </div>
        {requests.isLoading && !requests.data ? <div className="empty-state">Cargando solicitudes</div> : null}
        {requests.data && !requests.data.length ? <div className="empty-state">Todavía no tienes solicitudes.</div> : null}
        {(requests.data || []).map((request) => (
          <Link className="table-row loyalty-request-row" key={request.id} to={`/app/canje/solicitudes/${request.id}`}>
            <strong>
              {request.number}
              {request.kind === "gift" ? <em className="loyalty-tag">Regalo</em> : null}
            </strong>
            <span>{formatDate(request.created_at, locale)}</span>
            <StatusBadge status={request.status} />
            <span>{request.kind === "gift" ? "—" : `${formatPoints(request.points_total, locale)} pts`}</span>
          </Link>
        ))}
        <Pagination isLoading={requests.isLoading} onPageChange={requests.setPage} page={requests.page} total={requests.total} />
      </div>
    </div>
  );
}
