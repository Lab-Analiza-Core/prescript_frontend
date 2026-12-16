import { PackageCheck } from "lucide-react";
import { useState } from "react";

import { formatDate } from "../loyaltyUtils";
import { confirmReceipt, getSummary } from "../services/loyaltyService";
import { LoyaltyDialog, ProductList } from "./LoyaltyParts";
import { ReceiptForm } from "./ReceiptForm";
import { useAuth } from "../../../shared/context/useAuth";
import { useToast } from "../../../shared/context/useToast";
import { useApiResource } from "../../../shared/hooks/useApiResource";
import { getCountryLocale } from "../../../shared/utils/countryUtils";

import "../loyalty.css";

const POSTPONED_KEY = "prescript_loyalty_confirm_postponed";

const readPostponed = () => {
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(POSTPONED_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

// Al entrar a Prescript, pregunta por la primera entrega sin confirmar (Interactive Core decide desde qué día).
// "Recordarme después" la esconde hasta la próxima sesión del navegador. Si el canje no responde, no muestra nada.
export function PendingConfirmationModal() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const summary = useApiResource(getSummary, "pending-confirmations");
  const [hidden, setHidden] = useState(readPostponed);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pending = (summary.data?.pending_confirmations || []).find((item) => !hidden.includes(item.request_id));

  if (!pending) return null;

  const hide = (remember) => {
    const next = [...hidden, pending.request_id];
    setHidden(next);
    if (!remember) return;
    try {
      window.sessionStorage.setItem(POSTPONED_KEY, JSON.stringify(next));
    } catch {
      // Sin almacenamiento vuelve a preguntar al recargar.
    }
  };

  const submit = async (payload) => {
    setIsSubmitting(true);
    try {
      await confirmReceipt(pending.request_id, payload);
      showToast("Gracias por tu respuesta.", "success");
      hide(false);
    } catch {
      showToast("No se pudo enviar tu respuesta. Intenta de nuevo.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <LoyaltyDialog eyebrow="Confirmación pendiente" icon={PackageCheck} onClose={() => hide(true)} title={`Solicitud ${pending.number}`}>
      <p>Fidelización la marcó como entregada el {formatDate(pending.delivered_at, getCountryLocale(user?.country))}.</p>
      <ProductList products={pending.products} />
      <ReceiptForm
        extraAction={
          <button className="secondary-action compact" onClick={() => hide(true)} type="button">
            Recordarme después
          </button>
        }
        isSubmitting={isSubmitting}
        onSubmit={submit}
      />
    </LoyaltyDialog>
  );
}
