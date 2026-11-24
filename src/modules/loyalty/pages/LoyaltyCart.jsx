import { Gift, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";

import { QuantityStepper } from "../components/LoyaltyParts";
import { cartPayload, describeAttributes, formatPoints, newIdempotencyKey } from "../loyaltyUtils";
import { createRequest, listDoctors, validateCart } from "../services/loyaltyService";
import { SearchSelect } from "../../../shared/components/SearchSelect";
import { useToast } from "../../../shared/context/useToast";
import { useApiResource } from "../../../shared/hooks/useApiResource";
import { getApiErrorMessage } from "../../../shared/utils/apiErrors";

const VALIDATE_DELAY_MS = 400;

// Interactive Core valida existencias y proyectado en cada cambio; la confirmación usa una llave por intento
// para que un doble clic no cree dos solicitudes.
export function LoyaltyCart() {
  const { cart, locale, reloadSummary, summary } = useOutletContext();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const doctors = useApiResource(listDoctors, "doctors");
  const [doctorId, setDoctorId] = useState("");
  const [notes, setNotes] = useState("");
  const [check, setCheck] = useState({ data: null, error: null, key: "" });
  const [isSending, setIsSending] = useState(false);
  const attempt = useRef({ id: "", key: "" });

  const items = useMemo(() => cartPayload(cart.items), [cart.items]);
  const itemsKey = JSON.stringify(items);
  const doctorOptions = doctors.data || [];
  const selectedDoctor = doctorId || (doctorOptions.length === 1 ? String(doctorOptions[0].id) : "");

  useEffect(() => {
    if (!items.length) return undefined;
    let isActive = true;
    const timer = setTimeout(() => {
      validateCart(items)
        .then((data) => isActive && setCheck({ data, error: null, key: itemsKey }))
        .catch((error) => isActive && setCheck({ data: null, error, key: itemsKey }));
    }, VALIDATE_DELAY_MS);
    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [items, itemsKey]);

  if (!cart.items.length) {
    return (
      <div className="empty-state">
        Tu carrito está vacío. <Link to="/app/canje/catalogo">Ver el catálogo</Link>
      </div>
    );
  }

  const isChecked = check.key === itemsKey;
  const result = isChecked ? check.data : null;
  const canConfirm = Boolean(result?.can_confirm && selectedDoctor && summary.can_redeem && !isSending);

  const confirm = async () => {
    const attemptKey = `${itemsKey}|${selectedDoctor}|${notes}`;
    if (attempt.current.key !== attemptKey) attempt.current = { id: newIdempotencyKey(), key: attemptKey };
    setIsSending(true);
    try {
      const created = await createRequest({ delivery_doctor_id: Number(selectedDoctor), items, notes: notes.trim() }, attempt.current.id);
      cart.clear();
      reloadSummary();
      showToast(`Solicitud ${created.number} enviada.`, "success");
      navigate(`/app/canje/solicitudes/${created.id}`);
    } catch (error) {
      showToast(getApiErrorMessage(error, "No se pudo enviar la solicitud."), "error");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="loyalty-cart">
      <section aria-label="Premios del carrito" className="table-panel loyalty-cart-lines">
        {cart.items.map((item, index) => (
          <article className="loyalty-cart-line" key={item.key}>
            <span className="loyalty-cart-thumb">
              {item.image_url ? <img alt="" src={item.image_url} /> : <Gift size={22} aria-hidden="true" />}
            </span>
            <div className="loyalty-cart-copy">
              <strong>{item.name}</strong>
              {describeAttributes(item.attributes) ? <small>{describeAttributes(item.attributes)}</small> : null}
              <span>{formatPoints(item.price * item.quantity, locale)} pts</span>
              {result?.items?.[index]?.error ? <span className="field-error">{result.items[index].error}</span> : null}
            </div>
            <QuantityStepper max={item.limit} onChange={(value) => cart.setQuantity(item.key, value)} value={item.quantity} />
            <button aria-label={`Quitar ${item.name}`} className="icon-button danger-icon-button" onClick={() => cart.setQuantity(item.key, 0)} type="button">
              <Trash2 size={17} aria-hidden="true" />
            </button>
          </article>
        ))}
      </section>

      <aside aria-label="Confirmar solicitud" className="detail-panel loyalty-cart-summary">
        <dl>
          <div>
            <dt>Total</dt>
            <dd>{result ? `${formatPoints(result.points_total, locale)} pts` : "Calculando"}</dd>
          </div>
          <div>
            <dt>Te quedarán disponibles</dt>
            <dd>{result ? `${formatPoints(result.projected_after, locale)} pts` : "Calculando"}</dd>
          </div>
        </dl>

        {check.error && isChecked ? <p className="form-error">{getApiErrorMessage(check.error, "No se pudo revisar el carrito.")}</p> : null}
        {(result?.errors || []).map((message) => (
          <p className="form-error" key={message}>
            {message}
          </p>
        ))}

        <label>
          ¿Dónde quieres recibirlo?
          <SearchSelect aria-label="Consultorio de entrega" onChange={(event) => setDoctorId(event.target.value)} value={selectedDoctor}>
            <option value="">Elige un consultorio</option>
            {doctorOptions.map((doctor) => (
              <option key={doctor.id} value={doctor.id}>
                {doctor.clinic ? `${doctor.name} · ${doctor.clinic}` : doctor.name}
              </option>
            ))}
          </SearchSelect>
        </label>
        {doctors.error ? <p className="form-error">No se pudieron cargar tus médicos.</p> : null}

        <label>
          Notas para la entrega (opcional)
          <textarea maxLength={300} onChange={(event) => setNotes(event.target.value)} rows={3} value={notes} />
        </label>

        <button className="primary-action" disabled={!canConfirm} onClick={confirm} type="button">
          {isSending ? "Enviando" : "Confirmar solicitud"}
        </button>
        <small className="loyalty-hint">
          Los puntos quedan reservados al confirmar y se descuentan de tu saldo cuando Fidelización prepara el premio.
        </small>
      </aside>
    </div>
  );
}
