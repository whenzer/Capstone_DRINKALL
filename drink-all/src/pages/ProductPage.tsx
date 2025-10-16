import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { TbShoppingCartPlus } from 'react-icons/tb';
import { FiStar } from 'react-icons/fi';
import { API_BASE_URL } from '../utils/apiService';
import { useCart } from '../utils/cartContext';
import Skeleton from '../components/Skeleton';
import '../styles/shop.css';

import getReviewerName from '../utils/getReviewerName';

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
        setProduct(data?.data || data || null);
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
    try { await addToCartApi(p._id, 1); } catch {
      // fallback: guest cart handled elsewhere
    }
  };

  if (loading) return <div style={{ padding: 16 }}><Skeleton lines={4} /></div>;
  if (error) return <div style={{ padding: 24 }}>Error: {error}</div>;
  if (!product) return <div style={{ padding: 24 }}>Product not found.</div>;

  return (
    <div className="product-page-mobile">
      <header className="product-mobile-header">
        <button className="product-mobile-back" onClick={() => navigate(-1)} aria-label="Back">←</button>
        <h1 className="product-mobile-title">{product.name}</h1>
      </header>

      <div className="product-mobile-image-wrap">
        <LazyLoadImage src={product.image} alt={product.name} className="product-mobile-image" effect="blur" />
      </div>

      <main className="product-mobile-main">
        <div className="product-mobile-meta">
          <div className="product-mobile-price">{formatPrice(product.price)}</div>
          <div className="product-mobile-rating" aria-hidden>
            <FiStar style={{ color: '#FFB400', marginRight: 6 }} /> {(product.rating ?? 0).toFixed(1)}
          </div>
        </div>

        <div className="product-mobile-chips">
          {product.measurement && <span className="shop-chip">{product.measurement}</span>}
          {product.origin && <span className="shop-chip">{product.origin === 'imported' ? 'Imported' : 'Local'}</span>}
          {product.category && <span className="shop-chip">{product.category}</span>}
        </div>

        <section className="product-mobile-desc">
          {(() => {
            const desc = product.description || '';
            const MAX = 400;
            const isLong = typeof desc === 'string' && desc.length > MAX;
            return (
              <>
                <p className="shop-modal-desc">{(!isLong || descExpanded) ? desc : `${desc.slice(0, MAX).trim()}…`}</p>
                {isLong && !descExpanded && (
                  <button className="modal-read-more" onClick={() => setDescExpanded(true)}>Read more</button>
                )}
                {isLong && descExpanded && (
                  <button className="modal-read-more" onClick={() => setDescExpanded(false)}>Show less</button>
                )}
              </>
            );
          })()}
        </section>

        {Array.isArray(product.variants) && product.variants.length > 0 && (
          <section className="product-mobile-variants">
            <h4 className="shop-modal-section-title">Available variants</h4>
            <ul className="shop-variant-list">
              {product.variants.map((v: string, i: number) => <li key={i} className="shop-variant-item">{v}</li>)}
            </ul>
          </section>
        )}

        <div style={{ marginTop: 12 }}>
          <button className="shop-cart-button" onClick={(e) => addToCart(product, e)} aria-label={`Add ${product.name} to cart`}>
            <TbShoppingCartPlus size={18} /> Add to Cart
          </button>
        </div>

        <section className="product-mobile-reviews">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
            <h4 style={{ margin: 0 }}>Reviews</h4>
            <button className="show-reviews-toggle small" onClick={() => setShowReviews((s) => !s)}>{showReviews ? 'Hide' : 'Show'}</button>
          </div>
          {showReviews && (
            <div className="shop-modal-review-list scrollable" style={{ marginTop: 10 }}>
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
                    <div className="shop-modal-review-item" key={key}>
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
                        {user && <div className="review-item-by">— {user}</div>}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ padding: 18 }}>No reviews yet for this product.</div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default ProductPage;
