import { ArrowLeft, Gift, ShoppingCart, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";

import { ProductImage, QuantityStepper } from "../components/LoyaltyParts";
import { BLOCKED_MESSAGES, cartPayload, describeAttributes, formatPoints, newIdempotencyKey, toNumber } from "../loyaltyUtils";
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

  const { syncImages } = cart;
  const items = useMemo(() => cartPayload(cart.items), [cart.items]);
  const itemsKey = JSON.stringify(items);
  const doctorOptions = doctors.data || [];
  const selectedDoctor = doctorId || (doctorOptions.length === 1 ? String(doctorOptions[0].id) : "");

  useEffect(() => {
    if (!items.length) return undefined;
    let isActive = true;
    const timer = setTimeout(() => {
      validateCart(items)
        .then((data) => {
          if (!isActive) return;
          setCheck({ data, error: null, key: itemsKey });
          syncImages(data?.items);
        })
        .catch((error) => isActive && setCheck({ data: null, error, key: itemsKey }));
    }, VALIDATE_DELAY_MS);
    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [items, itemsKey, syncImages]);

  if (!cart.items.length) {
    return (
      <div className="loyalty-empty">
        <span className="loyalty-empty-icon" aria-hidden="true">
          <ShoppingCart size={30} />
        </span>
        <h2>Tu carrito está vacío</h2>
        <p>Elige premios del catálogo; aquí verás cuántos puntos usas y cuántos te quedan.</p>
        <Link className="primary-action" to="/app/canje/catalogo">
          <Gift size={18} aria-hidden="true" />
          Ver el catálogo
        </Link>
      </div>
    );
  }

  const isChecked = check.key === itemsKey;
  const result = isChecked ? check.data : null;
  const canConfirm = Boolean(result?.can_confirm && selectedDoctor && summary.can_redeem && !isSending);
  // Barra del saldo: cuánto de lo disponible usa este carrito (se pinta en rojo si se pasa).
  const available = Math.max(0, toNumber(summary.points?.projected));
  const usedPoints = result ? toNumber(result.points_total) : cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const usedPercent = available ? Math.min(100, Math.round((usedPoints / available) * 100)) : 100;
  const overBudget = usedPoints > available;
  const step = !result ? 1 : !selectedDoctor ? 2 : 3;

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
    <div className="page-stack">
    <Link className="link-action loyalty-back" to="/app/canje/catalogo">
      <ArrowLeft size={15} aria-hidden="true" />
      Seguir viendo premios
    </Link>
    <ol className="loyalty-cart-steps" aria-label="Pasos para pedir">
      {["Revisa tus premios", "Elige dónde recibirlos", "Confirma la solicitud"].map((label, index) => (
        <li className={index + 1 < step ? "is-done" : index + 1 === step ? "is-current" : ""} key={label}>
          <span>{index + 1}</span>
          {label}
        </li>
      ))}
    </ol>
    <div className="loyalty-cart">
      <section aria-label="Premios del carrito" className="table-panel loyalty-cart-lines">
        {cart.items.map((item, index) => (
          <article className="loyalty-cart-line" key={item.key}>
            <span className="loyalty-cart-thumb">
              <ProductImage src={result?.items?.[index]?.image_url || item.image_url} />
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
        <div className={overBudget ? "loyalty-budget is-over" : "loyalty-budget"}>
          <div className="loyalty-budget-head">
            <span>Usas de tus puntos disponibles</span>
            <strong>{usedPercent}%</strong>
          </div>
          <span className="loyalty-progress-track" role="presentation">
            <span className="loyalty-progress-fill" style={{ width: `${usedPercent}%` }} />
          </span>
          <small>
            {formatPoints(usedPoints, locale)} de {formatPoints(available, locale)} pts
            {overBudget ? " · te pasas, quita algún premio" : ""}
          </small>
        </div>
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
        {/* Si no se puede confirmar, se dice por qué junto al botón (no solo en el aviso de arriba). */}
        {!summary.can_redeem ? (
          <p className="loyalty-progress-note tone-warning">{BLOCKED_MESSAGES[summary.blocked_reason] || "Por ahora no puedes confirmar solicitudes."}</p>
        ) : !selectedDoctor ? (
          <p className="loyalty-hint">Elige el consultorio para poder confirmar.</p>
        ) : null}
        <small className="loyalty-hint">
          Los puntos quedan reservados al confirmar y se descuentan de tu saldo cuando Fidelización prepara el premio.
        </small>
      </aside>
    </div>
    </div>
  );
}
