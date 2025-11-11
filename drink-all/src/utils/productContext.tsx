import React, { createContext, useContext, useEffect, useState } from 'react';
import { API_BASE_URL } from './apiService';
import { normalizeProduct } from '../types/product';

const ProductContext = createContext<any>(null);

export const ProductProvider: React.FC<any> = ({ children }) => {
  const [products, setProducts] = useState<any[]>([]);
  const [map, setMap] = useState<Record<string, any>>({});

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/shop/products`);
        if (!res.ok) return;
        const json = await res.json();
        const listRaw = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
        const list = listRaw.map((p: any) => normalizeProduct(p));
        if (!alive) return;
        setProducts(list);
        const m: Record<string, any> = {};
        list.forEach((p: any) => { if (p && (p._id || p.id)) m[p._id || p.id] = p; });
        setMap(m);
      } catch (e) { /* ignore */ }
    })();
    return () => { alive = false; };
  }, []);

  return (
    <ProductContext.Provider value={{ products, productMap: map }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => useContext(ProductContext) as { products: any[]; productMap: Record<string, any> };

export default ProductContext;
