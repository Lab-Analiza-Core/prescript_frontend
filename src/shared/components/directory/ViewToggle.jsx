import { LayoutGrid, List } from "lucide-react";

const VIEWS = [
  { key: "cards", label: "Tarjetas", icon: LayoutGrid },
  { key: "list", label: "Lista", icon: List },
];

// Cambio entre tarjetas y lista, como en las pantallas de directorio de Interactive Core.
export function ViewToggle({ view, onChange }) {
  return (
    <div className="view-toggle" role="group" aria-label="Forma de ver la lista">
      {VIEWS.map(({ key, label, icon: Icon }) => (
        <button
          aria-pressed={view === key}
          className={view === key ? "active" : ""}
          key={key}
          onClick={() => onChange(key)}
          title={`Ver como ${label.toLowerCase()}`}
          type="button"
        >
          <Icon size={16} aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
