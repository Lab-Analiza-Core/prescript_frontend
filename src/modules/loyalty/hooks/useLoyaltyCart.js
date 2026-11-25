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

  return {
    add,
    clear,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    items,
    setQuantity,
  };
}
