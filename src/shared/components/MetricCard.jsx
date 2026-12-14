// Tarjeta de cifra con ícono. tone cambia solo el color del ícono: warning, danger, accent o copper.
// `as` permite usarla como enlace (p. ej. Link con `to`); el resto de props pasa al elemento.
export function MetricCard({ icon: Icon, label, value, hint, tone, className = "", as: Tag = "div", ...rest }) {
  const classes = ["metric-card", tone ? `is-${tone}` : "", className].filter(Boolean).join(" ");

  return (
    <Tag className={classes} {...rest}>
      {Icon ? (
        <span className="metric-icon" aria-hidden="true">
          <Icon size={20} />
        </span>
      ) : null}
      <span>{label}</span>
      <strong>{value}</strong>
      {hint ? <small>{hint}</small> : null}
    </Tag>
  );
}
