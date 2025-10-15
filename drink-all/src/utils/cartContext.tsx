import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import fetchWithRefresh, { API_BASE_URL } from './apiService';

// Types aligned with backend viewCart populate
export interface Product {
  _id: string;
  name: string;
  description?: string;
  category?: string;
  price: number;
  image?: string;
  stock?: number;
  rating?: number;
  measurement?: string;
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
  removeFromCart: (productId: string) => Promise<void>;
  refreshCart: () => Promise<void>;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<BackendCartItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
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

  const removeFromCart = async (productId: string) => {
    setError(null);
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/remove-from-cart/${productId}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        throw new Error(data?.message || `Failed to remove from cart (${res.status})`);
      }
      await refreshCart();
    } catch (err) {
      setError((err as Error)?.message || 'Failed to remove item');
      throw err;
    }
  };

  useEffect(() => {
    // Load cart on mount if authenticated
    const token = localStorage.getItem('accessToken');
    if (token) refreshCart();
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
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = (): CartContextValue => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};