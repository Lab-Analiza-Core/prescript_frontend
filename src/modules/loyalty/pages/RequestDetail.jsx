import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Link, useOutletContext, useParams } from "react-router-dom";

import { ProductImage, RequestProgress, StatusBadge } from "../components/LoyaltyParts";
import { ReceiptForm } from "../components/ReceiptForm";
import { RECEIPT_OPTIONS, describeAttributes, formatDate, formatPoints, getStatus } from "../loyaltyUtils";
import { cancelRequest, confirmReceipt, getRequest } from "../services/loyaltyService";
import { ConfirmDialog } from "../../users/components/ConfirmDialog";
import { useToast } from "../../../shared/context/useToast";
import { useApiResource } from "../../../shared/hooks/useApiResource";
import { getApiErrorMessage } from "../../../shared/utils/apiErrors";

export function RequestDetail() {
  const { requestId } = useParams();
  const { locale, reloadSummary } = useOutletContext();
  const { showToast } = useToast();
  const request = useApiResource(() => getRequest(requestId), requestId);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const data = request.data;

  if (request.error) {
    return (
      <p className="form-error" role="alert">
        No se pudo cargar la solicitud. <Link to="/app/canje/solicitudes">Volver a mis solicitudes</Link>
      </p>
    );
  }
  if (!data) return <div className="empty-state">Cargando solicitud</div>;

  // Cancelar y confirmar comparten el mismo cierre: avisar, recargar la solicitud y los puntos.
  const run = async (action, successMessage) => {
    setIsBusy(true);
    try {
      await action();
      showToast(successMessage, "success");
      setIsCancelOpen(false);
      request.reload();
      reloadSummary();
    } catch (error) {
      showToast(getApiErrorMessage(error, "No se pudo completar la acción."), "error");
    } finally {
      setIsBusy(false);
    }
  };

  const isGift = data.kind === "gift";
  const receivedLabel = RECEIPT_OPTIONS.find((option) => option.value === data.confirmation?.received)?.label;

  return (
    <div className="page-stack">
      <Link className="link-action loyalty-back" to="/app/canje/solicitudes">
        <ArrowLeft size={15} aria-hidden="true" />
        Mis solicitudes
      </Link>

      <article className="detail-panel loyalty-request">
        <header className="loyalty-request-header">
          <div>
            <span className="eyebrow">{isGift ? "Regalo de Fidelización" : "Canje de puntos"}</span>
            <h2>{data.number}</h2>
          </div>
          <StatusBadge status={data.status} />
        </header>

        <RequestProgress status={data.status} />

        <dl className="loyalty-facts">
          <div>
            <dt>Fecha</dt>
            <dd>{formatDate(data.created_at, locale, true)}</dd>
          </div>
          {isGift ? null : (
            <div>
              <dt>Puntos</dt>
              <dd>{formatPoints(data.points_total, locale)} pts</dd>
            </div>
          )}
          <div>
            <dt>Entrega en</dt>
            <dd>{data.delivery_doctor?.name || "Sin consultorio"}</dd>
          </div>
          {data.visitor_name ? (
            <div>
              <dt>Visitador</dt>
              <dd>{data.visitor_name}</dd>
            </div>
          ) : null}
        </dl>

        <ul className="loyalty-items">
          {(data.items || []).map((item, index) => (
            <li key={`${item.reward_name}-${index}`}>
              <span className="loyalty-cart-thumb">
                <ProductImage src={item.image_url} />
              </span>
              <div className="loyalty-item-copy">
                <strong>{item.reward_name}</strong>
                {describeAttributes(item.attributes) ? <small>{describeAttributes(item.attributes)}</small> : null}
              </div>
              <span>
                {item.quantity_included ?? item.quantity_requested} de {item.quantity_requested}
                {isGift ? "" : ` · ${formatPoints(item.points_total, locale)} pts`}
              </span>
            </li>
          ))}
        </ul>

        {data.notes ? <p className="loyalty-hint">Notas: {data.notes}</p> : null}

        {data.can_cancel ? (
          <button className="danger-action compact" onClick={() => setIsCancelOpen(true)} type="button">
            Cancelar solicitud
          </button>
        ) : null}
      </article>

      {data.can_confirm ? (
        <section className="detail-panel loyalty-panel">
          <h2>Confirma la entrega</h2>
          <ReceiptForm
            isSubmitting={isBusy}
            onSubmit={(payload) => run(() => confirmReceipt(data.id, payload), "Gracias por tu respuesta.")}
          />
        </section>
      ) : null}

      {data.confirmation ? (
        <section className="detail-panel loyalty-panel">
          <h2>Tu respuesta</h2>
          <p>
            {receivedLabel}
            {data.confirmation.rating ? ` · ${data.confirmation.rating} de 5` : ""}
            {data.confirmation.comment ? ` · ${data.confirmation.comment}` : ""}
          </p>
        </section>
      ) : null}

      <section className="detail-panel loyalty-panel">
        <h2>Historial</h2>
        <ol className="loyalty-timeline">
          {(data.events || []).map((event, index) => (
            <li key={`${event.status}-${event.at}-${index}`}>
              <strong>{getStatus(event.status).label}</strong>
              <span>{formatDate(event.at, locale, true)}</span>
              {event.comment ? <small>{event.comment}</small> : null}
            </li>
          ))}
        </ol>
      </section>

      {isCancelOpen
        ? createPortal(
            <ConfirmDialog
              isProcessing={isBusy}
              message="Se cancelará la solicitud y sus puntos vuelven a estar disponibles."
              onClose={() => setIsCancelOpen(false)}
              onConfirm={() => run(() => cancelRequest(data.id), "Solicitud cancelada.")}
              title="Cancelar solicitud"
            />,
            document.body,
          )
        : null}
    </div>
  );
}
