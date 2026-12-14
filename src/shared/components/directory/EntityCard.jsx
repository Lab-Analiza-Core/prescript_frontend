import { Link } from "react-router-dom";

const initialsOf = (name = "") =>
  String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "?";

/**
 * Tarjeta de registro (paciente, usuario, organización...).
 * avatar: { name, icon } — muestra el ícono o las iniciales del nombre.
 * title + to (enlace) u onOpen (botón) para abrir el detalle.
 * lines: [{ icon, text, muted }] — datos con ícono.
 * status: { tone, label } — tone: success, warning, danger, info o muted.
 * actions: botones del pie (derecha).
 */
export function EntityCard({ avatar = {}, title, to, onOpen, subtitle, tags, lines = [], status, actions, inactive = false, tone, children }) {
  const AvatarIcon = avatar.icon;
  const classes = ["entity-card", inactive ? "is-inactive" : "", tone ? `tone-${tone}` : ""].filter(Boolean).join(" ");

  let heading = <strong className="entity-card-title">{title}</strong>;
  if (to) {
    heading = (
      <Link className="entity-card-title" to={to}>
        {title}
      </Link>
    );
  } else if (onOpen) {
    heading = (
      <button className="entity-card-title" onClick={onOpen} type="button">
        {title}
      </button>
    );
  }

  return (
    <article className={classes}>
      <div className="entity-card-head">
        <span className="entity-avatar" aria-hidden="true">
          {AvatarIcon ? <AvatarIcon size={20} /> : initialsOf(avatar.name ?? (typeof title === "string" ? title : ""))}
        </span>
        <div className="entity-card-heading">
          {heading}
          {subtitle ? <small>{subtitle}</small> : null}
          {tags ? <div className="entity-card-tags">{tags}</div> : null}
        </div>
      </div>

      {lines.length || children ? (
        <div className="entity-card-body">
          {lines.map(({ icon: Icon, text, muted }, index) => (
            <p className={muted ? "entity-line is-muted" : "entity-line"} key={index}>
              {Icon ? <Icon size={15} aria-hidden="true" /> : null}
              <span>{text}</span>
            </p>
          ))}
          {children}
        </div>
      ) : null}

      {status || actions ? (
        <div className="entity-card-foot">
          {status ? <span className={`entity-status tone-${status.tone || "muted"}`}>{status.label}</span> : <span />}
          {actions ? <div className="entity-card-actions">{actions}</div> : null}
        </div>
      ) : null}
    </article>
  );
}

export function CardGrid({ children }) {
  return <div className="entity-grid">{children}</div>;
}
