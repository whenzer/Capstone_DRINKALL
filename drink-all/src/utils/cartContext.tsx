import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import fetchWithRefresh, { API_BASE_URL } from './apiService';

// Types aligned with backend viewCart populate
export interface Product {
  _id: string;
  name: string;
  description?: string;
  // legacy flat category kept for backward-compat; prefer meta.category
  category?: string;
  meta?: {
    category?: string;
    subcategory?: string;
    collection?: string;
    tags?: string[];
  };
  price: number;
  image?: string;
  stock?: number;
  rating?: number;
  // measurement migrated to object; keep string fallback during transition
  measurement?: string | { num: number; unit: string };
  origin?: string;
}

export interface BackendCartItem {
  _id?: string; // subdocument id
  item: Product | string; // populated on viewCart; id when returned by addToCart
  quantity: number;
}

interface CartContextValue {
  items: BackendCartItem[];
  isLoading: boolean;
  error: string | null;
  addToCart: (productId: string, quantity: number) => Promise<void>;
  updateCartItem: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (id: string, opts?: { byCartId?: boolean }) => Promise<void>;
  refreshCart: () => Promise<void>;
  subtotal: number;
  isMerging?: boolean;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<BackendCartItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isMerging, setIsMerging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refreshCart = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/view-cart`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || `Failed to view cart (${res.status})`);
      }
      const data = await res.json();
      const cart: BackendCartItem[] = Array.isArray(data?.cart) ? data.cart : [];
      setItems(cart);
    } catch (err) {
      setError((err as Error)?.message || 'Failed to load cart');
    } finally {
      setIsLoading(false);
    }
  };

  const addToCart = async (productId: string, quantity: number) => {
    setError(null);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/add-to-cart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ productId, quantity }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || `Failed to add to cart (${res.status})`);
      }
      // Refresh to get populated product details and updated quantities
      await refreshCart();
      // Auto-select the newly added item in cart selections
      try {
        const raw = localStorage.getItem('selectedCartItemIds');
        const ids = raw ? JSON.parse(raw) : [];
        if (!ids.includes(productId)) {
          ids.push(productId);
          localStorage.setItem('selectedCartItemIds', JSON.stringify(ids));
        }
      } catch {}
    } catch (err) {
      setError((err as Error)?.message || 'Failed to add to cart');
      throw err; // propagate for UI feedback when needed
    }
  };

  const updateCartItem = async (productId: string, quantity: number) => {
    setError(null);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/update-cart-item/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ quantity }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || `Failed to update cart item (${res.status})`);
      }
      // Update local state without full cart refresh to avoid UI flicker
      setItems((prev) => prev.map((ci) => {
        const id = typeof ci.item === 'string' ? ci.item : (ci.item as Product)?._id;
        if (id === productId) {
          return { ...ci, quantity };
        }
        return ci;
      }));
    } catch (err) {
      setError((err as Error)?.message || 'Failed to update item');
      throw err;
    }
  };

  const removeFromCart = async (id: string, opts?: { byCartId?: boolean }) => {
    setError(null);
    
    // Find the item name before removing it for the toast message
    let itemName = 'Item';
    const itemToRemove = items.find(item => {
      if (opts?.byCartId) {
        return item._id === id;
      } else {
        const productId = typeof item.item === 'string' ? item.item : (item.item as Product)?._id;
        return productId === id;
      }
    });
    if (itemToRemove && typeof itemToRemove.item === 'object') {
      itemName = (itemToRemove.item as Product).name;
    }
    
    try {
      let res;
      // If caller explicitly indicates this id is a cart subdocument id, call delete-cart
      if (opts?.byCartId) {
        res = await fetchWithRefresh(`${API_BASE_URL}/protected/delete-cart/${id}`, {
          method: 'DELETE',
          headers: { Accept: 'application/json' },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data?.success === false) {
          throw new Error(data?.message || `Failed to remove from cart (${res?.status})`);
        }
      } else {
        // treat id as productId and call existing endpoint
        res = await fetchWithRefresh(`${API_BASE_URL}/protected/remove-from-cart/${id}`, {
          method: 'DELETE',
          headers: { Accept: 'application/json' },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data?.success === false) {
          throw new Error(data?.message || `Failed to remove from cart (${res?.status})`);
        }
      }
      
      // Show success toast for authenticated users
      toast.error(`${itemName} removed from cart`, {
        icon: <FiX />,
        style: {
          background: '#EF4444',
          color: 'white',
        },
      });
      
      await refreshCart();
    } catch (err) {
      setError((err as Error)?.message || 'Failed to remove item');
      throw err;
    }
  };

  useEffect(() => {
    // Merge guest cart into server cart when user is authenticated.
    // Guard carefully so we don't run twice (React StrictMode/dev) and so isMerging
    // is always cleared.
    const tryMergeGuest = async () => {
      const token = localStorage.getItem('accessToken');
      if (!token) return; // nothing to do when not authenticated

      // Prevent concurrent merges across tabs or StrictMode double-invoke
      const lockKey = 'guest_cart_merge_lock';
      const existingLock = localStorage.getItem(lockKey);
      if (existingLock) {
        // Another tab/process is merging; just refresh cart and exit
        try { await refreshCart(); } catch {}
        return;
      }
      try {
        localStorage.setItem(lockKey, '1');
      } catch {}
      // Mark merging state
      setIsMerging(true);
      try {
        const raw = localStorage.getItem('guest_cart');
        if (!raw) {
          await refreshCart();
          return;
        }

        const guestItems = JSON.parse(raw) as Array<{ _id: string; quantity: number; price?: number }>;
        if (!Array.isArray(guestItems) || guestItems.length === 0) {
          await refreshCart();
          return;
        }

  // Remove guest cart immediately to act as a lock so duplicate effect runs
  // (for example in StrictMode/dev) won't re-process the same items.
  try { localStorage.removeItem('guest_cart'); } catch {}
  // notify UI that guest cart cleared
  try { window.dispatchEvent(new CustomEvent('guest_cart_updated')); } catch {}

        // Ensure we have the latest server cart to diff against
        await refreshCart();

        // Build a lookup of server items by product id by fetching the latest cart directly
        const serverMap = new Map<string, { quantity: number }>();
        try {
          const res = await fetchWithRefresh(`${API_BASE_URL}/protected/view-cart`, { method: 'GET', headers: { Accept: 'application/json' } });
          if (res.ok) {
            const data = await res.json().catch(() => ({}));
            const serverCart = Array.isArray(data?.cart) ? data.cart : [];
            for (const ci of serverCart) {
              const pid = typeof ci.item === 'string' ? ci.item : (ci.item as Product)?._id;
              if (!pid) continue;
              serverMap.set(pid, { quantity: ci.quantity });
            }
          }
        } catch (e) {
          // ignore and proceed — we'll attempt adds/updates which may fail individually
        }

        let mergedCount = 0;
        let mergedTotal = 0;

        // For each guest item, update server item if exists, otherwise add-to-cart.
        // Use direct API calls here to avoid intermediate refreshes; refresh once at the end.
        for (const g of guestItems) {
          try {
            const existing = serverMap.get(g._id);
            if (existing) {
              const newQty = (existing.quantity || 0) + (g.quantity || 0);
              // Call update endpoint directly
              await fetchWithRefresh(`${API_BASE_URL}/protected/update-cart-item/${g._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({ quantity: newQty }),
              });
              mergedCount += g.quantity || 0;
              mergedTotal += (g.price || 0) * (g.quantity || 0);
            } else {
              // Not present on server, add the guest quantity
              await fetchWithRefresh(`${API_BASE_URL}/protected/add-to-cart`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
                body: JSON.stringify({ productId: g._id, quantity: g.quantity || 1 }),
              });
              mergedCount += g.quantity || 0;
              mergedTotal += (g.price || 0) * (g.quantity || 0);
            }
          } catch (e) {
            // ignore individual failures; continue merging others
          }
        }

        // Persist a small merged flag for UI banners
        try {
          localStorage.setItem('guest_cart_merged', JSON.stringify({ count: mergedCount, total: mergedTotal }));
        } catch {}

        // Refresh server cart to reflect merged items
        await refreshCart();
      } catch (err) {
        // Try to refresh cart if anything went wrong while keeping merging state handling
        try { await refreshCart(); } catch {}
      } finally {
        try { localStorage.removeItem(lockKey); } catch {}
        setIsMerging(false);
      }
    };

    tryMergeGuest();
  }, []);

  const subtotal = useMemo(() => {
    return items.reduce((sum, ci) => {
      const p = ci.item as Product;
      const price = typeof p?.price === 'number' ? p.price : 0;
      return sum + price * ci.quantity;
    }, 0);
  }, [items]);

  const value: CartContextValue = {
    items,
    isLoading,
    error,
    addToCart,
    updateCartItem,
    removeFromCart,
    refreshCart,
    subtotal,
    isMerging,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};