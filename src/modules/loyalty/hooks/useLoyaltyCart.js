import { useCallback, useEffect, useState } from "react";

import { cartLineKey, maxQuantity, rewardPrice } from "../loyaltyUtils";

// El carrito vive en el navegador de la secretaria hasta que confirma. Si el almacenamiento no está
// disponible (navegación privada), funciona igual pero se pierde al recargar.
const readCart = (storageKey) => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

export function useLoyaltyCart(userId) {
  const storageKey = `prescript_loyalty_cart_${userId || "anon"}`;
  const [items, setItems] = useState(() => readCart(storageKey));

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // Sin almacenamiento el carrito dura lo que dure la pestaña.
    }
  }, [items, storageKey]);

  const add = useCallback((reward, quantity, attributes = {}) => {
    const key = cartLineKey(reward.id, attributes);
    const limit = maxQuantity(reward);
    setItems((current) => {
      const existing = current.find((item) => item.key === key);
      const line = {
        attributes,
        image_url: reward.image_url || null,
        key,
        limit,
        name: reward.name,
        price: rewardPrice(reward),
        quantity: Math.min(limit, (existing?.quantity || 0) + quantity),
        reward_id: reward.id,
      };
      return existing ? current.map((item) => (item.key === key ? line : item)) : [...current, line];
    });
  }, []);

  // Cantidad 0 o menos quita la línea.
  const setQuantity = useCallback((key, quantity) => {
    setItems((current) =>
      quantity > 0
        ? current.map((item) => (item.key === key ? { ...item, quantity: Math.min(item.limit || quantity, quantity) } : item))
        : current.filter((item) => item.key !== key),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  // Pone al día la imagen guardada de cada línea con la que devuelve Interactive Core al validar el carrito
  // (una línea agregada antes de que el premio tuviera foto se quedaría con el ícono para siempre).
  const syncImages = useCallback((lines = []) => {
    const fresh = new Map(
      (lines || []).filter((line) => line && !line.error && line.reward_id != null).map((line) => [line.reward_id, line.image_url || null]),
    );
    if (!fresh.size) return;
    setItems((current) => {
      let changed = false;
      const next = current.map((item) => {
        if (!fresh.has(item.reward_id) || fresh.get(item.reward_id) === (item.image_url || null)) return item;
        changed = true;
        return { ...item, image_url: fresh.get(item.reward_id) };
      });
      return changed ? next : current;
    });
  }, []);

  return {
    add,
    clear,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    items,
    setQuantity,
    syncImages,
  };
}
