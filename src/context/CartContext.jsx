import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { PRICING_CONFIG, PRODUCTS } from '../data/products.js';

const CART_STORAGE_KEY = 'mobilab_cart_v1';
const ORDERS_STORAGE_KEY = 'mobilab_orders_v1';

const CartContext = createContext(null);

function readInitialCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => {
      const catalogMatch = PRODUCTS.find((p) => p.id === item.id);
      return catalogMatch ? { ...item, unitPrice: catalogMatch.unitPrice } : item;
    });
  } catch {
    return [];
  }
}

function readSavedOrders() {
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readInitialCart);
  const [savedOrders, setSavedOrders] = useState(readSavedOrders);
  const [toastMessage, setToastMessage] = useState('');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(savedOrders));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedOrders]);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = window.setTimeout(() => setToastMessage(''), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);

  const addToCart = (product, quantity = 1, { showDrawer = true } = {}) => {
    const safeQty = Math.max(1, Math.min(50, Number(quantity) || 1));
    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: Math.min(50, item.quantity + safeQty) }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          slug: product.slug,
          route: product.route,
          name: product.name,
          subtitle: product.subtitle,
          packLabel: product.packLabel || '',
          unitPrice: product.unitPrice,
          image: product.images?.[0]?.src || '',
          quantity: safeQty,
        },
      ];
    });
    setToastMessage(`Added ${safeQty} × ${product.name} to your cart.`);
    if (showDrawer) {
      setIsDrawerOpen(true);
    }
  };

  const updateQuantity = (productId, nextQuantity) => {
    const qty = Number(nextQuantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: Math.min(50, Math.floor(qty)) } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const recordOrder = (order) => {
    setSavedOrders((prev) => [order, ...prev.filter((o) => o.reference !== order.reference)]);
  };

  const totals = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const hasUnpricedItems = items.some(
      (item) => item.unitPrice === null || item.unitPrice === undefined
    );
    const subtotal =
      items.length === 0
        ? 0
        : hasUnpricedItems
        ? null
        : items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

    const shippingFee =
      items.length === 0 ? 0 : PRICING_CONFIG.shippingFeeNGN;

    const total =
      subtotal !== null ? subtotal + (shippingFee ?? 0) : null;

    return {
      itemCount,
      hasUnpricedItems,
      subtotal,
      shippingFee,
      total,
    };
  }, [items]);

  const value = {
    items,
    savedOrders,
    toastMessage,
    setToastMessage,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    recordOrder,
    ...totals,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
