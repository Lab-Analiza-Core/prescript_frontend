import { useState } from "react";
import { useParams } from "react-router-dom";

import { ProductList } from "../components/LoyaltyParts";
import { ReceiptForm } from "../components/ReceiptForm";
import { formatDate } from "../loyaltyUtils";
import { getPublicConfirmation, sendPublicConfirmation } from "../services/loyaltyService";
import { BrandMark } from "../../../shared/components/BrandMark";
import { useApiResource } from "../../../shared/hooks/useApiResource";
import { getApiErrorMessage } from "../../../shared/utils/apiErrors";

import "../loyalty.css";

const linkProblem = (error) =>
  error?.response?.status === 410
    ? "Este enlace ya se usó o venció. Si todavía no respondiste, entra a Prescript para confirmar la entrega."
    : "No encontramos esta entrega. Revisa que el enlace esté completo.";

// Página pública del enlace del correo: confirma la entrega sin iniciar sesión.
export function PublicConfirmation() {
  const { token } = useParams();
  const info = useApiResource(() => getPublicConfirmation(token), token);
  const [state, setState] = useState({ done: false, error: "", isSubmitting: false });

  const submit = async (payload) => {
    setState({ done: false, error: "", isSubmitting: true });
    try {
      await sendPublicConfirmation(token, payload);
      setState({ done: true, error: "", isSubmitting: false });
    } catch (error) {
      setState({ done: false, error: getApiErrorMessage(error, "No se pudo enviar tu respuesta."), isSubmitting: false });
    }
  };

  const data = info.data;
  let body;
  if (info.error) body = <p className="form-error">{linkProblem(info.error)}</p>;
  else if (!data) body = <div className="empty-state">Cargando</div>;
  else if (state.done || data.answered) body = <p className="form-success">Gracias, recibimos tu respuesta.</p>;
  else {
    body = (
      <>
        {data.products ? (
          <>
            <p className="loyalty-hint">
              Solicitud {data.number}, entregada el {formatDate(data.delivered_at)}:
            </p>
            <ProductList products={data.products} />
          </>
        ) : (
          <p className="loyalty-hint">
            Solicitud {data.number}, entregada el {formatDate(data.delivered_at)}: {data.items.join(", ")}.
          </p>
        )}
        {state.error ? <p className="form-error">{state.error}</p> : null}
        <ReceiptForm isSubmitting={state.isSubmitting} onSubmit={submit} />
      </>
    );
  }

  return (
    <main className="auth-screen">
      <section aria-label="Confirmar entrega" className="auth-panel auth-panel-wide">
        <BrandMark className="brand-mark" size={54} />
        <div className="auth-heading">
          <p>Prescript</p>
          <h1>Confirma tu entrega</h1>
        </div>
        {body}
      </section>
    </main>
  );
}
