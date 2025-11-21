import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { IoIosClose } from 'react-icons/io';
import { TbShoppingCartPlus } from 'react-icons/tb';
import { FiCheck, FiInfo } from 'react-icons/fi';
import toast, { Toaster, ToastBar } from 'react-hot-toast';
import { useCart } from '../utils/cartContext';
import getReviewerName from '../utils/getReviewerName';
import { parseMeasurementToMl } from '../utils/volume';
import '../styles/shop.css';

interface Props {
  product: any;
  onClose: () => void;
  initialShowReviews?: boolean;
}

const ProductModal: React.FC<Props> = ({ product, onClose, initialShowReviews = false }) => {
  const [showModalReviews, setShowModalReviews] = useState<boolean>(initialShowReviews);
  const [descExpanded, setDescExpanded] = useState(false);
  const [titleExpanded, setTitleExpanded] = useState(false);
  const [expandedReviews, setExpandedReviews] = useState<Record<string, boolean>>({});
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);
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
    if (isAddingToCart) return; // Prevent spam clicking
    
    setIsAddingToCart(true);
    
    try {
      const token = !!localStorage.getItem('accessToken');
      if (!token) {
        // Simulate brief delay for visual feedback
        await new Promise(resolve => setTimeout(resolve, 300));
        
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
        
        // Show success toast for guest users
        toast.success(`${p.name} added to cart`, {
          icon: <FiCheck />,
          style: {
            background: '#10B981',
            color: 'white',
          },
        });
      } else {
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
      }
    } catch (error) {
      toast.error('Failed to add to cart', {
        style: {
          background: '#EF4444',
          color: 'white',
        },
      });
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <div className="shop-modal-overlay" role="dialog" aria-modal="true" aria-label={`Product details for ${product.name}`} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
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
      <div className="shop-modal">
        <div className="shop-modal-inner">
          <div className="shop-modal-main">
            <button className="shop-modal-close" aria-label="Close product details" onClick={onClose}><IoIosClose size={20} /></button>
            <div className="shop-modal-image-wrap">
              <LazyLoadImage src={product.image || ''} alt={product.name} className="shop-modal-image" effect="blur" />
            </div>
            <div className="shop-modal-details">
              {(() => {
                const titleText = product.name || '';
                const titleMaxChars = 60; // Approximate 2 lines
                const isTitleLong = titleText.length > titleMaxChars;
                return (
                  <div className="shop-modal-title-wrapper">
                    <h2 className={`shop-modal-title ${titleExpanded ? 'expanded' : isTitleLong ? 'clamped' : ''}`}>
                      {titleText}
                    </h2>
                    {isTitleLong && !titleExpanded && (
                      <button className="title-see-more" onClick={() => setTitleExpanded(true)}>
                        See more...
                      </button>
                    )}
                    {isTitleLong && titleExpanded && (
                      <button className="title-see-more" onClick={() => setTitleExpanded(false)}>
                        See less
                      </button>
                    )}
                  </div>
                );
              })()}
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
                {product.measurement && (
                  <span 
                    className="shop-chip shop-chip-clickable"
                    title={typeof product.measurement === 'string' ? product.measurement : `${product.measurement.num}${product.measurement.unit}`}
                    onClick={() => setInfoModal({ title: 'Measurement', content: typeof product.measurement === 'string' ? product.measurement : `${product.measurement.num}${product.measurement.unit}` })}
                  >
                    {typeof product.measurement === 'string' ? product.measurement : `${product.measurement.num}${product.measurement.unit}`}
                  </span>
                )}
                {product.origin && (
                  <span 
                    className="shop-chip shop-chip-clickable"
                    title={product.origin === 'imported' ? 'Imported' : 'Local'}
                    onClick={() => setInfoModal({ title: 'Origin', content: product.origin === 'imported' ? 'Imported' : 'Local' })}
                  >
                    {product.origin === 'imported' ? 'Imported' : 'Local'}
                  </span>
                )}
                {(product.meta?.category || product.category) && (
                  <span 
                    className="shop-chip shop-chip-clickable"
                    title={product.meta?.category || product.category}
                    onClick={() => setInfoModal({ title: 'Category', content: product.meta?.category || product.category })}
                  >
                    {product.meta?.category || product.category}
                  </span>
                )}
                {product.meta?.subcategory && (
                  <span 
                    className="shop-chip shop-chip-clickable"
                    title={product.meta.subcategory}
                    onClick={() => setInfoModal({ title: 'Subcategory', content: product.meta.subcategory })}
                  >
                    {product.meta.subcategory}
                  </span>
                )}
                {product.meta?.collection && (
                  <span 
                    className="shop-chip shop-chip-clickable"
                    title={product.meta.collection}
                    onClick={() => setInfoModal({ title: 'Collection', content: product.meta.collection })}
                  >
                    {product.meta.collection}
                  </span>
                )}
                {(() => {
                  const volumeData = parseMeasurementToMl(product.measurement as any, (product.meta?.category || product.category));
                  if (volumeData.shots && volumeData.shots > 0) {
                    return (
                      <span 
                        className="shop-chip shop-chip-clickable"
                        title={`Approximately ${volumeData.shots} shots`}
                        onClick={() => setInfoModal({ title: 'Number of Shots', content: `Approximately ${volumeData.shots} shots` })}
                      >
                        ~{volumeData.shots} shots
                      </span>
                    );
                  }
                  return null;
                })()}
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
                <button 
                  className={`shop-cart-button ${isAddingToCart ? 'loading' : ''}`}
                  aria-label={`Add ${product.name} to cart`} 
                  onClick={(e) => addToCart(product, e)}
                  disabled={isAddingToCart}
                >
                  {isAddingToCart ? (
                    <>
                      <span className="button-spinner"></span>
                      Adding...
                    </>
                  ) : (
                    <>
                      <TbShoppingCartPlus size={18} /> Add to Cart
                    </>
                  )}
                </button>
              </div>

              {/* Inline Reviews Section for screens ≤1170px */}
              <div className="shop-modal-reviews-inline">
                <div className="shop-modal-reviews-inline-header">
                  <div className="inline-reviews-title">
                    <div className="inline-stars-rating">
                      <div className="modal-stars" aria-hidden>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className={`star ${i < Math.round(product.rating || 0) ? 'filled' : ''}`}>{i < Math.round(product.rating || 0) ? '★' : '☆'}</span>
                        ))}
                      </div>
                      <span className="inline-average-rating">{(product.rating ?? 0).toFixed(1)}</span>
                    </div>
                    <div className="inline-review-count">{(Array.isArray((product as any).ratings) ? (product as any).ratings.length : 0)} reviews</div>
                  </div>
                  <button className="show-reviews-toggle" onClick={() => setShowModalReviews((s) => !s)}>
                    {showModalReviews ? 'Hide Reviews' : 'Show Reviews'}
                  </button>
                </div>
                {showModalReviews && (
                  <div className="shop-modal-review-list inline-scrollable">
                    <AnimatePresence>
                      {Array.isArray((product as any).ratings) && (product as any).ratings.length > 0 ? (
                        (product as any).ratings.slice(0, 50).map((rv: any, idx: number) => {
                          const r = rv?.rating ?? {};
                          const star = r?.star ?? 0;
                          const txt = r?.review ?? '';
                          const uid = rv?._id ?? `idx-${idx}`;
                          const user = getReviewerName(rv);
                          const key = `rev-inline-${uid}`;
                          const isExpanded = !!expandedReviews[key];
                          // Show toggle if text is long OR has multiple lines that might exceed 4 lines
                          const lineCount = txt ? txt.split('\n').length : 0;
                          const avgCharsPerLine = 50; // approximate chars per line
                          const estimatedLines = Math.ceil(txt.length / avgCharsPerLine) + lineCount;
                          const showToggle = txt && (txt.length > 200 || lineCount > 2 || estimatedLines > 4);
                          return (
                            <motion.div
                              className="shop-modal-review-item"
                              key={key}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -20 }}
                              transition={{
                                duration: 0.4,
                                delay: idx * 0.05,
                                ease: [0.25, 0.46, 0.45, 0.94]
                              }}
                              layout
                            >
                              <div className="review-item-stars" aria-hidden>
                                {Array.from({ length: 5 }).map((_, j) => (
                                  <span key={j} className={`star ${j < Math.round(star) ? 'filled' : ''}`}>{j < Math.round(star) ? '★' : '☆'}</span>
                                ))}
                              </div>
                              <div className="review-item-body">
                                <motion.div
                                  className={`review-item-text ${isExpanded ? 'expanded' : 'multi-line'}`}
                                  layout
                                  transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                                >
                                  {txt}
                                </motion.div>
                                <AnimatePresence>
                                  {showToggle && (
                                    <motion.button
                                      className="review-expand-toggle"
                                      onClick={() => setExpandedReviews((prev) => ({ ...prev, [key]: !prev[key] }))}
                                      aria-expanded={isExpanded}
                                      initial={{ opacity: 0, scale: 0.8 }}
                                      animate={{ opacity: 1, scale: 1 }}
                                      exit={{ opacity: 0, scale: 0.8 }}
                                      transition={{ duration: 0.2 }}
                                      whileHover={{ scale: 1.05 }}
                                      whileTap={{ scale: 0.95 }}
                                    >
                                      {isExpanded ? 'Show less' : 'Read more'}
                                    </motion.button>
                                  )}
                                </AnimatePresence>
                                {user && <div className="review-item-by">— {user}</div>}
                              </div>
                            </motion.div>
                          );
                        })
                      ) : (
                        <motion.div
                          className="shop-modal-review-item"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                          style={{
                            justifyContent: 'center',
                            alignItems: 'center',
                            padding: '40px 20px',
                            textAlign: 'center',
                            color: 'var(--text-light)',
                            fontStyle: 'italic'
                          }}
                        >
                          No reviews yet for this product.
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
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
              <AnimatePresence>
                {Array.isArray((product as any).ratings) && (product as any).ratings.length > 0 ? (
                  (product as any).ratings.slice(0, 50).map((rv: any, idx: number) => {
                    const r = rv?.rating ?? {};
                    const star = r?.star ?? 0;
                    const txt = r?.review ?? '';
                    const uid = rv?._id ?? `idx-${idx}`;
                    const user = getReviewerName(rv);
                    const key = `rev-${uid}`;
                    const isExpanded = !!expandedReviews[key];
                    // Show toggle if text is long OR has multiple lines that might exceed 4 lines
                    const lineCount = txt ? txt.split('\n').length : 0;
                    const avgCharsPerLine = 50; // approximate chars per line
                    const estimatedLines = Math.ceil(txt.length / avgCharsPerLine) + lineCount;
                    const showToggle = txt && (txt.length > 200 || lineCount > 2 || estimatedLines > 4);
                    return (
                      <motion.div
                        className="shop-modal-review-item"
                        key={key}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{
                          duration: 0.4,
                          delay: idx * 0.05,
                          ease: [0.25, 0.46, 0.45, 0.94]
                        }}
                        layout
                      >
                        <div className="review-item-stars" aria-hidden>
                          {Array.from({ length: 5 }).map((_, j) => (
                            <span key={j} className={`star ${j < Math.round(star) ? 'filled' : ''}`}>{j < Math.round(star) ? '★' : '☆'}</span>
                          ))}
                        </div>
                        <div className="review-item-body">
                          <motion.div
                            className={`review-item-text ${isExpanded ? 'expanded' : 'multi-line'}`}
                            layout
                            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                          >
                            {txt}
                          </motion.div>
                          <AnimatePresence>
                            {showToggle && (
                              <motion.button
                                className="review-expand-toggle"
                                onClick={() => setExpandedReviews((prev) => ({ ...prev, [key]: !prev[key] }))}
                                aria-expanded={isExpanded}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                transition={{ duration: 0.2 }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                {isExpanded ? 'Show less' : 'Read more'}
                              </motion.button>
                            )}
                          </AnimatePresence>
                          {user && <div className="review-item-by">— {user}</div>}
                        </div>
                      </motion.div>
                    );
                  })
                ) : (
                  <motion.div
                    className="shop-modal-review-item"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
                    style={{
                      justifyContent: 'center',
                      alignItems: 'center',
                      padding: '40px 20px',
                      textAlign: 'center',
                      color: 'var(--text-light)',
                      fontStyle: 'italic'
                    }}
                  >
                    No reviews yet for this product.
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Info Modal */}
      {infoModal && (
        <div className="shop-info-modal-overlay" onClick={() => setInfoModal(null)}>
          <div className="shop-info-modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className="shop-info-modal-header">
              <div className="shop-info-modal-icon">
                <FiInfo size={24} />
              </div>
              <h3 className="shop-info-modal-title">{infoModal.title}</h3>
            </div>
            <div className="shop-info-modal-body">
              <p className="shop-info-modal-content">{infoModal.content}</p>
            </div>
            <div className="shop-info-modal-footer">
              <button className="shop-info-modal-btn" onClick={() => setInfoModal(null)}>
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductModal;
