import { useState } from "react";

const STORAGE_PREFIX = "prescript:view:";
const VALID = new Set(["cards", "list"]);

function readStored(key, fallback) {
  try {
    const value = window.localStorage.getItem(STORAGE_PREFIX + key);
    return VALID.has(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

// Vista elegida por pantalla (tarjetas o lista); se recuerda en este navegador.
export function useViewMode(key, fallback = "cards") {
  const [view, setView] = useState(() => readStored(key, fallback));

  const changeView = (next) => {
    if (!VALID.has(next)) return;
    setView(next);
    try {
      window.localStorage.setItem(STORAGE_PREFIX + key, next);
    } catch {
      // Sin almacenamiento (modo privado): la vista vale solo para esta visita.
    }
  };

  return [view, changeView];
}
