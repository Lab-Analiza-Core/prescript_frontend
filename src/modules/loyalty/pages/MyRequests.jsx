import { useState } from "react";
import { CalendarDays, Coins, Gift, Package } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";

import { StatusBadge } from "../components/LoyaltyParts";
import { REQUEST_STATUS, formatDate, formatPoints, getStatus } from "../loyaltyUtils";
import { listRequests } from "../services/loyaltyService";
import { Pagination } from "../../../shared/components/Pagination";
import { SearchSelect } from "../../../shared/components/SearchSelect";
import { usePagedResource } from "../../../shared/hooks/usePagedResource";
import { CardGrid, EntityCard } from "../../../shared/components/directory/EntityCard";
import { ViewToggle } from "../../../shared/components/directory/ViewToggle";
import { useViewMode } from "../../../shared/components/directory/useViewMode";

export function MyRequests() {
  const { locale } = useOutletContext();
  const [status, setStatus] = useState("");
  const requests = usePagedResource((page) => listRequests({ page, status }), status);
  const [view, setView] = useViewMode("canje-solicitudes");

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
        <ViewToggle onChange={setView} view={view} />
      </div>

      {requests.error ? <p className="form-error" role="alert">No se pudieron cargar tus solicitudes.</p> : null}

      {view === "cards" ? (
        <div className="directory-cards">
          {requests.isLoading && !requests.data ? <div className="empty-state">Cargando solicitudes</div> : null}
          {requests.data && !requests.data.length ? <div className="empty-state">Todavía no tienes solicitudes.</div> : null}
          {requests.data?.length ? (
            <CardGrid>
              {requests.data.map((request) => {
                const isGift = request.kind === "gift";
                const { label, tone } = getStatus(request.status);
                return (
                  <EntityCard
                    avatar={{ icon: isGift ? Gift : Package }}
                    key={request.id}
                    lines={[
                      { icon: CalendarDays, text: formatDate(request.created_at, locale) },
                      isGift
                        ? { icon: Gift, text: "Regalo de fidelización (sin costo)", muted: true }
                        : { icon: Coins, text: `${formatPoints(request.points_total, locale)} pts` },
                    ]}
                    status={{ tone, label }}
                    tags={isGift ? <em className="loyalty-tag">Regalo</em> : null}
                    title={request.number}
                    to={`/app/canje/solicitudes/${request.id}`}
                    tone={isGift ? "copper" : undefined}
                  />
                );
              })}
            </CardGrid>
          ) : null}
          <Pagination isLoading={requests.isLoading} onPageChange={requests.setPage} page={requests.page} total={requests.total} />
        </div>
      ) : (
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
      )}
    </div>
  );
}
