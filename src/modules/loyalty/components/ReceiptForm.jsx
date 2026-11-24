import { Star } from "lucide-react";
import { useState } from "react";

import { RECEIPT_OPTIONS } from "../loyaltyUtils";

const RATINGS = [1, 2, 3, 4, 5];

// La misma pregunta en el detalle de la solicitud, el aviso al entrar y la página pública del correo.
export function ReceiptForm({ extraAction = null, isSubmitting, onSubmit }) {
  const [received, setReceived] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const submit = (event) => {
    event.preventDefault();
    onSubmit({ comment: comment.trim(), rating: rating || null, received });
  };

  return (
    <form className="loyalty-receipt" onSubmit={submit}>
      <fieldset className="loyalty-choice">
        <legend>¿Recibiste tu solicitud?</legend>
        {RECEIPT_OPTIONS.map((option) => (
          <button
            aria-pressed={received === option.value}
            className={received === option.value ? "loyalty-chip active" : "loyalty-chip"}
            key={option.value}
            onClick={() => setReceived(option.value)}
            type="button"
          >
            {option.label}
          </button>
        ))}
      </fieldset>
      <fieldset className="loyalty-choice">
        <legend>¿Cómo calificas la entrega? (opcional)</legend>
        {RATINGS.map((value) => (
          <button
            aria-label={`${value} de 5`}
            aria-pressed={rating >= value}
            className={rating >= value ? "loyalty-star active" : "loyalty-star"}
            key={value}
            onClick={() => setRating(value === rating ? 0 : value)}
            type="button"
          >
            <Star size={22} aria-hidden="true" />
          </button>
        ))}
      </fieldset>
      <label>
        Comentario (opcional)
        <textarea maxLength={500} onChange={(event) => setComment(event.target.value)} rows={3} value={comment} />
      </label>
      <div className="loyalty-form-actions">
        {extraAction}
        <button className="primary-action compact" disabled={!received || isSubmitting} type="submit">
          {isSubmitting ? "Enviando" : "Enviar respuesta"}
        </button>
      </div>
    </form>
  );
}
