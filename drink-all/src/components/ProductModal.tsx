import React, { useEffect, useState } from 'react';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { IoIosClose } from 'react-icons/io';
import { TbShoppingCartPlus } from 'react-icons/tb';
import { FiCheck } from 'react-icons/fi';
import toast, { Toaster } from 'react-hot-toast';
import { useCart } from '../utils/cartContext';
import getReviewerName from '../utils/getReviewerName';
import '../styles/shop.css';

interface Props {
  product: any;
  onClose: () => void;
  initialShowReviews?: boolean;
}

const ProductModal: React.FC<Props> = ({ product, onClose, initialShowReviews = false }) => {
  const [showModalReviews, setShowModalReviews] = useState<boolean>(initialShowReviews);
  const [descExpanded, setDescExpanded] = useState(false);
  const [expandedReviews, setExpandedReviews] = useState<Record<string, boolean>>({});
  const { addToCart: addToCartApi } = useCart() as any;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open');
    return () => { window.removeEventListener('keydown', onKey); document.body.classList.remove('modal-open'); };
  }, [onClose]);

  if (!product) return null;

  const formatPrice = (v?: number) => {
    if (typeof v !== 'number' || Number.isNaN(v)) return '₱0.00';
    try { return v.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }); } catch { return `₱${v.toFixed(2)}`; }
  };

  const addToCart = async (p: any, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    // Support guest users: store in localStorage without refreshing the page
    try {
      const token = !!localStorage.getItem('accessToken');
      if (!token) {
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
        
        // Show success toast for guest users
        toast.success(`${p.name} added to cart`, {
          icon: <FiCheck />,
          style: {
            background: '#10B981',
            color: 'white',
          },
        });
        return;
      }
      // Authenticated path uses backend API
      await addToCartApi(p._id, 1);
      
      // Show success toast for authenticated users
      toast.success(`${p.name} added to cart`, {
        icon: <FiCheck />,
        style: {
          background: '#10B981',
          color: 'white',
        },
      });
    } catch { /* ignore */ }
  };

  return (
    <div className="shop-modal-overlay" role="dialog" aria-modal="true" aria-label={`Product details for ${product.name}`} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <Toaster position="top-right" />
      <div className="shop-modal">
        <div className="shop-modal-inner">
          <div className="shop-modal-main">
            <button className="shop-modal-close" aria-label="Close product details" onClick={onClose}><IoIosClose size={20} /></button>
            <div className="shop-modal-image-wrap">
              <LazyLoadImage src={product.image || ''} alt={product.name} className="shop-modal-image" effect="blur" />
            </div>
            <div className="shop-modal-details">
              <h2 className="shop-modal-title">{product.name}</h2>
              <div className="shop-modal-rating">
                <div className="modal-stars" aria-hidden>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={`star ${i < Math.round(product.rating || 0) ? 'filled' : ''}`}>{i < Math.round(product.rating || 0) ? '★' : '☆'}</span>
                  ))}
                </div>
                <div className="modal-rating-meta">{(product.rating ?? 0).toFixed(1)} • {(Array.isArray((product as any).ratings) ? (product as any).ratings.length : 0)} reviews</div>
                <button className="show-reviews-toggle small" onClick={() => setShowModalReviews((s) => !s)}>{showModalReviews ? 'Hide' : 'Show'}</button>
              </div>
              <div className="shop-modal-meta">
                {product.measurement && <span className="shop-chip">{product.measurement}</span>}
                {product.origin && <span className="shop-chip">{product.origin === 'imported' ? 'Imported' : 'Local'}</span>}
                {product.category && <span className="shop-chip">{product.category}</span>}
              </div>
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

              <div className="shop-modal-price">{formatPrice(product.price)}</div>

              <div className="shop-modal-actions">
                <button className="shop-cart-button" aria-label={`Add ${product.name} to cart`} onClick={(e) => addToCart(product, e)}>
                  <TbShoppingCartPlus size={18} /> Add to Cart
                </button>
              </div>
            </div>
          </div>

          <div className={`shop-modal-reviews-panel ${showModalReviews ? 'open' : ''}`}>
            <div className="shop-modal-reviews-header">
              <div className="modal-stars" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className={`star ${i < Math.round(product.rating || 0) ? 'filled' : ''}`}>{i < Math.round(product.rating || 0) ? '★' : '☆'}</span>
                ))}
              </div>
              <div className="modal-rating-meta">{(product.rating ?? 0).toFixed(1)} • {(Array.isArray((product as any).ratings) ? (product as any).ratings.length : 0)} reviews</div>
              <button className="show-reviews-toggle small" onClick={() => setShowModalReviews((s) => !s)}>{showModalReviews ? 'Hide' : 'Show'}</button>
            </div>
            <div className="shop-modal-review-list scrollable">
              {Array.isArray((product as any).ratings) && (product as any).ratings.length > 0 ? (
                (product as any).ratings.slice(0, 50).map((rv: any, idx: number) => {
                  const r = rv?.rating ?? {};
                  const star = r?.star ?? 0;
                  const txt = r?.review ?? '';
                  const uid = rv?._id ?? `idx-${idx}`;
                  const user = getReviewerName(rv);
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
