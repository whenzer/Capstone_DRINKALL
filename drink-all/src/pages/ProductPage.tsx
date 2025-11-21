import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { motion } from 'framer-motion';
import { TbShoppingCartPlus } from 'react-icons/tb';
import { FiStar, FiCheck } from 'react-icons/fi';
import toast, { Toaster, ToastBar } from 'react-hot-toast';
import { API_BASE_URL } from '../utils/apiService';
import { normalizeProduct } from '../types/product';
import { useCart } from '../utils/cartContext';
import Skeleton from '../components/Skeleton';
import '../styles/shop.css';

import getReviewerName from '../utils/getReviewerName';
import { formatMeasurement } from '../types/product';

const ProductPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [descExpanded, setDescExpanded] = useState(false);
  const [showReviews, setShowReviews] = useState(false);
  const [expandedReviews, setExpandedReviews] = useState<Record<string, boolean>>({});
  const { addToCart: addToCartApi } = useCart() as any;

  useEffect(() => {
    let alive = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE_URL}/shop/products/${id}`);
        if (!res.ok) throw new Error(`Failed to load product (${res.status})`);
  const data = await res.json();
        if (!alive) return;
  const raw = data?.data || data || null;
  setProduct(raw ? normalizeProduct(raw) : null);
      } catch (err) {
        if (!alive) return;
        setError((err as Error)?.message || 'Failed to load product');
      } finally { if (alive) setLoading(false); }
    };
    if (id) load();
    return () => { alive = false; };
  }, [id]);

  const formatPrice = (v?: number) => {
    if (typeof v !== 'number' || Number.isNaN(v)) return '₱0.00';
    try { return v.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }); } catch { return `₱${(v || 0).toFixed(2)}`; }
  };

  const addToCart = async (p: any, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const token = !!localStorage.getItem('accessToken');
    
    if (!token) {
      // Guest cart handling
      try {
        const raw = localStorage.getItem('guest_cart');
        const list: Array<any> = raw ? JSON.parse(raw) : [];
        const existing = list.find((it) => it._id === p._id);
        if (existing) {
          existing.quantity = (existing.quantity || 0) + 1;
        } else {
          list.push({ _id: p._id, name: p.name, price: p.price, image: p.image, quantity: 1 });
        }
        localStorage.setItem('guest_cart', JSON.stringify(list));
        try { window.dispatchEvent(new CustomEvent('guest_cart_updated')); } catch {}
        // Auto-select the newly added item
        try {
          const rawSelections = localStorage.getItem('selectedCartItemIds');
          const selections = rawSelections ? JSON.parse(rawSelections) : [];
          if (!selections.includes(p._id)) {
            selections.push(p._id);
            localStorage.setItem('selectedCartItemIds', JSON.stringify(selections));
          }
        } catch {}
        
        toast.success(`${p.name} added to cart (guest)`, {
          icon: <FiCheck />,
          style: {
            background: '#10B981',
            color: 'white',
          },
          duration: 4000,
        });
      } catch (err) {
        toast.error('Failed to add to cart', {
          style: {
            background: '#EF4444',
            color: 'white',
          },
        });
      }
      return;
    }

    try { 
      await addToCartApi(p._id, 1);
      toast.success(`${p.name} added to cart`, {
        icon: <FiCheck />,
        style: {
          background: '#10B981',
          color: 'white',
        },
        duration: 4000,
      });
    } catch {
      toast.error('Failed to add to cart', {
        style: {
          background: '#EF4444',
          color: 'white',
        },
      });
    }
  };

  if (loading) return <div style={{ padding: 16 }}><Skeleton lines={4} /></div>;
  if (error) return <div style={{ padding: 24 }}>Error: {error}</div>;
  if (!product) return <div style={{ padding: 24 }}>Product not found.</div>;

  return (
    <>
      <Toaster position="top-right">
        {(t) => (
          <ToastBar toast={t}>
            {({ icon, message }) => (
              <div 
                onClick={() => toast.dismiss(t.id)}
                style={{ 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center',
                  width: '100%'
                }}
              >
                {icon}
                {message}
              </div>
            )}
          </ToastBar>
        )}
      </Toaster>
      {/* Desktop Layout */}
      <div className="product-page-desktop">
        <div className="product-desktop-container">
          <motion.div 
            className="product-desktop-image-section"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <motion.div
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <LazyLoadImage 
                src={product.image} 
                alt={product.name} 
                className="product-desktop-image" 
                effect="blur" 
              />
            </motion.div>
          </motion.div>

          <motion.div 
            className="product-desktop-info-section"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
          >
            <motion.h1 
              className="product-desktop-title"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              {product.name}
            </motion.h1>

            <motion.div 
              className="product-desktop-meta"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <div className="product-desktop-price">{formatPrice(product.price)}</div>
              <div className="product-desktop-rating" aria-hidden>
                <FiStar /> <span>{(product.rating ?? 0).toFixed(1)}</span>
              </div>
            </motion.div>

            <motion.div 
              className="product-desktop-chips"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
            >
              {product.measurement && <span className="product-desktop-chip">{formatMeasurement(product.measurement)}</span>}
              {product.origin && <span className="product-desktop-chip">{product.origin === 'imported' ? 'Imported' : 'Local'}</span>}
              {(product.meta?.category || product.category) && <span className="product-desktop-chip">{product.meta?.category || product.category}</span>}
            </motion.div>

            <motion.section 
              className="product-desktop-description"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
            >
              {(() => {
                const desc = product.description || '';
                const MAX = 400;
                const isLong = typeof desc === 'string' && desc.length > MAX;
                return (
                  <>
                    <p className="product-desktop-desc-text">{(!isLong || descExpanded) ? desc : `${desc.slice(0, MAX).trim()}…`}</p>
                    {isLong && !descExpanded && (
                      <button className="product-desktop-read-more" onClick={() => setDescExpanded(true)}>Read more</button>
                    )}
                    {isLong && descExpanded && (
                      <button className="product-desktop-read-more" onClick={() => setDescExpanded(false)}>Show less</button>
                    )}
                  </>
                );
              })()}
            </motion.section>

            {Array.isArray(product.variants) && product.variants.length > 0 && (
              <motion.section 
                className="product-desktop-variants"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.8 }}
              >
                <h4 className="product-desktop-variants-title">Available variants</h4>
                <ul className="product-desktop-variant-list">
                  {product.variants.map((v: string, i: number) => <li key={i} className="product-desktop-variant-item">{v}</li>)}
                </ul>
              </motion.section>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.9 }}
            >
              <button className="product-desktop-cart-button" onClick={(e) => addToCart(product, e)} aria-label={`Add ${product.name} to cart`}>
                <TbShoppingCartPlus size={20} /> Add to Cart
              </button>
            </motion.div>
          </motion.div>
        </div>

        <motion.section 
          className="product-desktop-reviews-section"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.0 }}
        >
          <div className="product-desktop-reviews-header">
            <h3 className="product-desktop-reviews-title">Customer Reviews</h3>
            <button className="product-desktop-reviews-toggle" onClick={() => setShowReviews((s) => !s)}>
              {showReviews ? 'Hide Reviews' : 'Show Reviews'}
            </button>
          </div>
          
          {showReviews && (
            <motion.div 
              className="product-desktop-review-list scrollable"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4 }}
            >
              {Array.isArray(product.ratings) && product.ratings.length > 0 ? (
                product.ratings.slice(0, 50).map((rv: any, idx: number) => {
                  const r = rv?.rating ?? {};
                  const star = r?.star ?? 0;
                  const txt = r?.review ?? '';
                  const uid = rv?._id ?? `idx-${idx}`;
                  const user = getReviewerName(rv) || rv?.reviewer || rv?.author || '';
                  const key = `rev-${uid}`;
                  const isExpanded = !!expandedReviews[key];
                  const showToggle = txt && txt.length > 180;
                  return (
                    <motion.div 
                      className="shop-modal-review-item" 
                      key={key}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.1 }}
                    >
                      <div className="review-item-stars" aria-hidden>
                        {Array.from({ length: 5 }).map((_, j) => (
                          <span key={j} className={`star ${j < Math.round(star) ? 'filled' : ''}`}>{j < Math.round(star) ? '★' : '☆'}</span>
                        ))}
                      </div>
                      <div className="review-item-body">
                        <div className={`review-item-text ${isExpanded ? 'expanded' : 'multi-line'}`}>{txt}</div>
                        {showToggle && (
                          <button className="review-expand-toggle" onClick={() => setExpandedReviews((prev) => ({ ...prev, [key]: !prev[key] }))} aria-expanded={isExpanded}>{isExpanded ? 'Show less' : 'Read more'}</button>
                        )}
                        {user && <div className="review-item-by">{user}</div>}
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <motion.div 
                  style={{ padding: 18, textAlign: 'center', color: 'var(--text-light)' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  No reviews yet for this product.
                </motion.div>
              )}
            </motion.div>
          )}
        </motion.section>
      </div>

      {/* Mobile Layout (Original) */}
      <div className="product-page-mobile">
        <motion.header 
          className="product-mobile-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <motion.button 
            className="product-mobile-back" 
            onClick={() => navigate(-1)} 
            aria-label="Back"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            ←
          </motion.button>
          <motion.h1 
            className="product-mobile-title"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {product.name}
          </motion.h1>
        </motion.header>

        <motion.div 
          className="product-mobile-image-wrap"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
        >
          <motion.div
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          >
            <LazyLoadImage src={product.image} alt={product.name} className="product-mobile-image" effect="blur" />
          </motion.div>
        </motion.div>

        <motion.main 
          className="product-mobile-main"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
        >
          <motion.div 
            className="product-mobile-meta"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="product-mobile-price">{formatPrice(product.price)}</div>
            <div className="product-mobile-rating" aria-hidden>
              <FiStar style={{ color: '#FFB400', marginRight: 6 }} /> {(product.rating ?? 0).toFixed(1)}
            </div>
          </motion.div>

          <motion.div 
            className="product-mobile-chips"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            {product.measurement && <span className="shop-chip">{formatMeasurement(product.measurement)}</span>}
            {product.origin && <span className="shop-chip">{product.origin === 'imported' ? 'Imported' : 'Local'}</span>}
            {(product.meta?.category || product.category) && <span className="shop-chip">{product.meta?.category || product.category}</span>}
          </motion.div>

          <motion.section 
            className="product-mobile-desc"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            {(() => {
              const desc = product.description || '';
              const MAX = 400;
              const isLong = typeof desc === 'string' && desc.length > MAX;
              return (
                <>
                  <p className="shop-modal-desc">{(!isLong || descExpanded) ? desc : `${desc.slice(0, MAX).trim()}…`}</p>
                  {isLong && !descExpanded && (
                    <motion.button 
                      className="modal-read-more" 
                      onClick={() => setDescExpanded(true)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                    >
                      Read more
                    </motion.button>
                  )}
                  {isLong && descExpanded && (
                    <motion.button 
                      className="modal-read-more" 
                      onClick={() => setDescExpanded(false)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                    >
                      Show less
                    </motion.button>
                  )}
                </>
              );
            })()}
          </motion.section>

          {Array.isArray(product.variants) && product.variants.length > 0 && (
            <motion.section 
              className="product-mobile-variants"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
            >
              <h4 className="shop-modal-section-title">Available variants</h4>
              <ul className="shop-variant-list">
                {product.variants.map((v: string, i: number) => (
                  <motion.li 
                    key={i} 
                    className="shop-variant-item"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.8 + i * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                  >
                    {v}
                  </motion.li>
                ))}
              </ul>
            </motion.section>
          )}

          <motion.div 
            style={{ marginTop: 12 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.9 }}
          >
            <motion.button 
              className="shop-cart-button" 
              onClick={(e) => addToCart(product, e)} 
              aria-label={`Add ${product.name} to cart`}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <TbShoppingCartPlus size={18} /> Add to Cart
            </motion.button>
          </motion.div>

          <motion.section 
            className="product-mobile-reviews"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 1.0 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
              <h4 style={{ margin: 0 }}>Reviews</h4>
              <motion.button 
                className="show-reviews-toggle small" 
                onClick={() => setShowReviews((s) => !s)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                {showReviews ? 'Hide' : 'Show'}
              </motion.button>
            </div>
            {showReviews && (
              <motion.div 
                className="shop-modal-review-list scrollable" 
                style={{ marginTop: 10 }}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4 }}
              >
                {Array.isArray(product.ratings) && product.ratings.length > 0 ? (
                  product.ratings.slice(0, 50).map((rv: any, idx: number) => {
                    const r = rv?.rating ?? {};
                    const star = r?.star ?? 0;
                    const txt = r?.review ?? '';
                    const uid = rv?._id ?? `idx-${idx}`;
                      const user = getReviewerName(rv) || rv?.reviewer || rv?.author || '';
                    const key = `rev-${uid}`;
                    const isExpanded = !!expandedReviews[key];
                    const showToggle = txt && txt.length > 180;
                    return (
                      <motion.div 
                        className="shop-modal-review-item" 
                        key={key}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: idx * 0.1 }}
                        whileHover={{ y: -2 }}
                      >
                        <div className="review-item-stars" aria-hidden>
                          {Array.from({ length: 5 }).map((_, j) => (
                            <span key={j} className={`star ${j < Math.round(star) ? 'filled' : ''}`}>{j < Math.round(star) ? '★' : '☆'}</span>
                          ))}
                        </div>
                        <div className="review-item-body">
                          <div className={`review-item-text ${isExpanded ? 'expanded' : 'multi-line'}`}>{txt}</div>
                          {showToggle && (
                            <motion.button 
                              className="review-expand-toggle" 
                              onClick={() => setExpandedReviews((prev) => ({ ...prev, [key]: !prev[key] }))} 
                              aria-expanded={isExpanded}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              transition={{ duration: 0.2 }}
                            >
                              {isExpanded ? 'Show less' : 'Read more'}
                            </motion.button>
                          )}
                          {user && <div className="review-item-by">{user}</div>}
                        </div>
                      </motion.div>
                    );
                  })
                ) : (
                  <motion.div 
                    style={{ padding: 18 }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    No reviews yet for this product.
                  </motion.div>
                )}
              </motion.div>
            )}
          </motion.section>
        </motion.main>
      </div>
    </>
  );
};

export default ProductPage;
