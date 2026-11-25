import { PanelLeftClose, PanelLeftOpen, Stethoscope } from "lucide-react";
import { NavLink } from "react-router-dom";

import { getVisibleNavigation } from "../../config/accessConfig";
import { useTheme } from "../context/useTheme";

// `isCompact`: solo íconos (escritorio). El nombre de cada opción queda en el title y en aria-label.
export function Sidebar({ isCompact = false, isGlobalAdmin = false, onNavigate, onToggleCompact, role }) {
  const items = getVisibleNavigation(role, { isGlobalAdmin });
  const { logo } = useTheme();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        {logo && !isCompact ? (
          <img className="sidebar-logo" src={logo} alt="Prescript" />
        ) : (
          <>
            <div className="brand-symbol">
              <Stethoscope size={20} aria-hidden="true" />
            </div>
            <div className="sidebar-brand-text">
              <strong>Prescript</strong>
              <span>Bitacora clinica</span>
            </div>
          </>
        )}
      </div>

      <nav className="side-nav" aria-label="Modulos de Prescript">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              aria-label={isCompact ? item.label : undefined}
              className="side-link"
              key={item.path}
              onClick={onNavigate}
              title={isCompact ? item.label : undefined}
              to={item.path}
            >
              <span className="side-icon">
                <Icon size={22} aria-hidden="true" />
              </span>
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {onToggleCompact ? (
        <button
          aria-label={isCompact ? "Expandir menú" : "Contraer menú"}
          aria-pressed={isCompact}
          className="side-link sidebar-collapse"
          onClick={onToggleCompact}
          title={isCompact ? "Expandir menú" : "Contraer menú"}
          type="button"
        >
          <span className="side-icon">
            {isCompact ? <PanelLeftOpen size={20} aria-hidden="true" /> : <PanelLeftClose size={20} aria-hidden="true" />}
          </span>
          <span>Contraer menú</span>
        </button>
      ) : null}
    </aside>
  );
}
