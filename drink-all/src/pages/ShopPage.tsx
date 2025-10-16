import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { FiStar, FiFilter, FiSearch } from 'react-icons/fi';
import { CiShop } from 'react-icons/ci';
import { IoIosClose } from 'react-icons/io';
import { TbShoppingCartPlus } from "react-icons/tb";
import { useNavigate } from 'react-router-dom';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import { API_BASE_URL } from '../utils/apiService';
import { getMaybeStale, setCached } from '../utils/cache';
import { useCart } from '../utils/cartContext';
import '../styles/shop.css';
// Reuse product card visuals/animations from landing page for consistency
import '../styles/landingPage.css';

interface Product {
  _id: string;
  name: string;
  description: string;
  category: 'beer' | 'wine' | 'spirits' | 'non-alcoholic';
  price: number;
  image: string;
  stock?: number;
  rating?: number; // 0-5
  measurement: string; // e.g. 750ml
  origin: 'local' | 'imported';
  variants?: string[]; // optional variants if applicable
}

type SortOption = 'relevance' | 'price_asc' | 'price_desc' | 'rating_desc' | 'name_asc' | 'name_desc';

const ShopPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [showModalReviews, setShowModalReviews] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [expandedReviews, setExpandedReviews] = useState<Record<string, boolean>>({});
  const { addToCart: addToCartApi } = useCart();
  const [cartNotice, setCartNotice] = useState<string | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);
  const [guestCartItem, setGuestCartItem] = useState<Product | null>(null);
  const navigate = useNavigate();
  const [mergeInfo, setMergeInfo] = useState<{ count?: number; total?: number } | null>(null);
  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const PRODUCTS_PER_PAGE = 16; // 4 lanes x 4 rows

  // Controls
  const [search, setSearch] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedOrigins, setSelectedOrigins] = useState<string[]>([]);
  const [priceMin, setPriceMin] = useState<number | ''>('');
  const [priceMax, setPriceMax] = useState<number | ''>('');
  const [ratingMin, setRatingMin] = useState<number>(0);
  const [sort, setSort] = useState<SortOption>('relevance');

  // Framer Motion variants – aligned with LandingPage.tsx
  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number]}
    }
  };
  const stagger = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12 } }
  };

  // Derived data
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.category));
    return Array.from(set);
  }, [products]);

  const origins = useMemo(() => ['local', 'imported'], []);

  const effectivePriceMin = typeof priceMin === 'number' ? priceMin : 0;
  const effectivePriceMax = typeof priceMax === 'number' ? priceMax : Number.POSITIVE_INFINITY;

  // Smart caching: show cached products instantly and revalidate in background
  useEffect(() => {
    let alive = true;

    const SHOP_CACHE_KEY = 'shop_products_v1';
    const SHOP_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

    const load = async () => {
      const { data: cached } = getMaybeStale<Product[]>(SHOP_CACHE_KEY);
      if (cached && alive) {
        setProducts(cached);
        setIsLoading(false); // Instant display from cache
      } else {
        setIsLoading(true);
      }

      setError(null);
      try {
        const res = await fetch(`${API_BASE_URL}/shop/products`, {
          method: 'GET',
          headers: { Accept: 'application/json' }
        });
        if (!res.ok) throw new Error(`Failed to load products (${res.status})`);
        const data = await res.json();
        const list: Product[] = Array.isArray(data?.data) ? data.data : [];
        if (alive) setProducts(list);
        // Update cache for fast subsequent loads
        setCached<Product[]>(SHOP_CACHE_KEY, list, SHOP_CACHE_TTL_MS);
      } catch (err) {
        // If no cache, surface error; if cache exists, silently keep cached view
        if (!cached && alive) setError((err as Error)?.message || 'Failed to load products.');
      } finally {
        if (alive) setIsLoading(false);
      }
    };

    load();
    return () => { alive = false; };
  }, []);

  // Show merge banner if backend merged guest cart on sign-in
  useEffect(() => {
    try {
      const raw = localStorage.getItem('guest_cart_merged');
      if (raw) {
        const obj = JSON.parse(raw);
        setMergeInfo(obj);
        // keep key until user dismisses or auto-timeout clears it
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!mergeInfo) return;
    const t = setTimeout(() => {
      try { localStorage.removeItem('guest_cart_merged'); } catch {}
      setMergeInfo(null);
    }, 6000);
    return () => clearTimeout(t);
  }, [mergeInfo]);

  const dismissMerge = () => {
    try { localStorage.removeItem('guest_cart_merged'); } catch {}
    setMergeInfo(null);
  };

  // Close modal on Escape
  useEffect(() => {
    if (!activeProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.classList.add('modal-open');
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('modal-open');
    };
  }, [activeProduct]);

  const filteredProducts = useMemo(() => {
    let list = [...products];
    // Search
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter((p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      );
    }
    // Category filter
    if (selectedCategories.length > 0) {
      list = list.filter((p) => selectedCategories.includes(p.category));
    }
    // Origin filter
    if (selectedOrigins.length > 0) {
      list = list.filter((p) => selectedOrigins.includes(p.origin));
    }
    // Price filter
    list = list.filter((p) => p.price >= effectivePriceMin && p.price <= effectivePriceMax);
    // Rating filter
    list = list.filter((p) => (p.rating ?? 0) >= ratingMin);
    // Sorting
    const cmp = (a: Product, b: Product) => {
      switch (sort) {
        case 'price_asc': return a.price - b.price;
        case 'price_desc': return b.price - a.price;
        case 'rating_desc': return (b.rating ?? 0) - (a.rating ?? 0);
        case 'name_asc': return a.name.localeCompare(b.name);
        case 'name_desc': return b.name.localeCompare(a.name);
        case 'relevance':
        default:
          // Keep existing order (as returned from backend)
          return 0;
      }
    };
    return list.sort(cmp);
  }, [products, search, selectedCategories, selectedOrigins, effectivePriceMin, effectivePriceMax, ratingMin, sort]);

  // Derive pagination values
  const totalPages = useMemo(() => {
    const count = filteredProducts.length;
    return count > 0 ? Math.ceil(count / PRODUCTS_PER_PAGE) : 1;
  }, [filteredProducts]);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    const end = start + PRODUCTS_PER_PAGE;
    return filteredProducts.slice(start, end);
  }, [filteredProducts, currentPage]);

  // Reset to first page when filters/search/sort change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategories, selectedOrigins, priceMin, priceMax, ratingMin, sort]);

  // Clamp currentPage to available totalPages when data changes
  useEffect(() => {
    setCurrentPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) => prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]);
  };
  const toggleOrigin = (org: string) => {
    setSelectedOrigins((prev) => prev.includes(org) ? prev.filter((o) => o !== org) : [...prev, org]);
  };
  const resetFilters = () => {
    setSelectedCategories([]);
    setSelectedOrigins([]);
    setPriceMin('');
    setPriceMax('');
    setRatingMin(0);
    setSort('relevance');
  };

  const openModal = (product: Product) => {
    setActiveProduct(product);
    setShowModalReviews(false);
    setDescExpanded(false);
  };

  // Listen for product updates (after rating) and refresh local product data
  useEffect(() => {
    const onUpdated = (e: any) => {
      const updated = e?.detail;
      if (!updated || !updated._id) return;
      setProducts((prev) => prev.map((p) => p._id === updated._id ? { ...p, ...(updated as any) } : p));
      // If modal is open for that product, update it too
      setActiveProduct((cur) => cur && cur._id === updated._id ? { ...cur, ...(updated as any) } : cur);
    };
    window.addEventListener('product_updated', onUpdated as EventListener);
    return () => window.removeEventListener('product_updated', onUpdated as EventListener);
  }, []);

  const closeModal = () => {
    setActiveProduct(null);
  };

  const addToCart = async (product: Product, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCartError(null);
    setCartNotice(null);
    // If not authenticated, store a guest cart locally and show a banner
    const token = !!localStorage.getItem('accessToken');
    if (!token) {
      try {
        const raw = localStorage.getItem('guest_cart');
        const list: Array<any> = raw ? JSON.parse(raw) : [];
        const existing = list.find((it) => it._id === product._id);
        if (existing) {
          existing.quantity = (existing.quantity || 0) + 1;
        } else {
          list.push({ _id: product._id, name: product.name, price: product.price, image: product.image, quantity: 1 });
        }
        localStorage.setItem('guest_cart', JSON.stringify(list));
            // notify other tabs/components that guest cart changed
            try { window.dispatchEvent(new CustomEvent('guest_cart_updated')); } catch {}
        setCartNotice(`${product.name} added to cart (guest)`);
        setGuestCartItem(product);
        setTimeout(() => setCartNotice(null), 3500);
      } catch (err) {
        const message = (err as Error)?.message || 'Failed to add to cart';
        setCartError(message);
        setTimeout(() => setCartError(null), 3000);
      }
      return;
    }

    try {
      await addToCartApi(product._id, 1);
      setCartNotice(`${product.name} added to cart`);
      // Auto-clear notice after a short delay
      setTimeout(() => setCartNotice(null), 2000);
    } catch (err) {
      const message = (err as Error)?.message || 'Failed to add to cart';
      setCartError(message);
      setTimeout(() => setCartError(null), 3000);
    }
  };

  return (
    <div className="shop-page">
      <GlobalHeader />
      <main className="shop-content">
      <div className="shop-container">
        {cartError && (
          <div className="shop-error-banner" role="alert" aria-live="assertive">{cartError}</div>
        )}
        {cartNotice && (
          <div className="shop-success-banner" role="status" aria-live="polite">{cartNotice}</div>
        )}
        {mergeInfo && (
          <div className="merge-success shop-success-banner" role="status">
            <div>Guest cart merged: {mergeInfo.count ?? 0} items added (approx. ₱{(mergeInfo.total ?? 0).toFixed(2)})</div>
            <button className="close" onClick={dismissMerge} aria-label="Dismiss merge banner">×</button>
          </div>
        )}
        {guestCartItem && (
          <div className="shop-guest-banner" role="status">
            <div className="guest-msg">You added <strong>{guestCartItem.name}</strong> to a guest cart. Please sign in to keep your cart synced.</div>
            <div className="guest-actions">
              <button className="guest-btn" onClick={() => navigate('/')}>Sign in</button>
              <button className="guest-btn ghost" onClick={() => navigate('/cart')}>View guest cart</button>
            </div>
          </div>
        )}
          <header className="shop-header">
            <h1 className="shop-title"><CiShop style={{ verticalAlign: 'middle', marginRight: 8 }} /> Shop</h1>
            <p className="shop-subtitle">Explore our curated selection of premium beverages</p>
          </header>

          <section className="shop-controls" aria-label="Search and sorting">
            <div className="shop-search-bar">
              <FiSearch className="shop-search-icon" aria-hidden="true" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products by name or description"
                aria-label="Search products"
              />
            </div>

            <div className="shop-sort">
              <label htmlFor="sort" className="shop-sr-only">Sort</label>
              <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as SortOption)} aria-label="Sort products">
                <option value="relevance">Sort: Relevance</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating_desc">Rating: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
                <option value="name_desc">Name: Z to A</option>
              </select>
            </div>
          </section>

          <section className="shop-body">
            <aside className="shop-filters" aria-label="Filters">
              <div className="shop-filters-header"><FiFilter /> Filters</div>
              <div className="shop-filter-group">
                <h4 className="shop-filter-title">Category</h4>
                <div className="shop-filter-options">
                  {categories.map((cat) => (
                    <label key={cat} className="shop-filter-option">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat)}
                        onChange={() => toggleCategory(cat)}
                      />
                      <span className="shop-label">{cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="shop-filter-group">
                <h4 className="shop-filter-title">Origin</h4>
                <div className="shop-filter-options">
                  {origins.map((org) => (
                    <label key={org} className="shop-filter-option">
                      <input
                        type="checkbox"
                        checked={selectedOrigins.includes(org)}
                        onChange={() => toggleOrigin(org)}
                      />
                      <span className="shop-label">{org.charAt(0).toUpperCase() + org.slice(1)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="shop-filter-group">
                <h4 className="shop-filter-title">Price</h4>
                <div className="shop-price-inputs">
                  <input
                    type="number"
                    min={0}
                    value={priceMin === '' ? '' : priceMin}
                    onChange={(e) => setPriceMin(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="Min"
                    aria-label="Minimum price"
                  />
                  <span className="shop-dash">—</span>
                  <input
                    type="number"
                    min={0}
                    value={priceMax === '' ? '' : priceMax}
                    onChange={(e) => setPriceMax(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="Max"
                    aria-label="Maximum price"
                  />
                </div>
              </div>

              <div className="shop-filter-group">
                <h4 className="shop-filter-title">Minimum Rating</h4>
                <select value={ratingMin} onChange={(e) => setRatingMin(Number(e.target.value))} aria-label="Minimum rating">
                  <option value={0}>All ratings</option>
                  <option value={1}>1+</option>
                  <option value={2}>2+</option>
                  <option value={3}>3+</option>
                  <option value={4}>4+</option>
                </select>
              </div>

              <button className="shop-reset-button" onClick={resetFilters}>Reset filters</button>
            </aside>

            <section className="shop-products-area">
              {isLoading ? (
                <div className="shop-products-grid">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div className="shop-product-card shop-skeleton" key={i}>
                      <div className="shop-skel-image" />
                      <div className="shop-skel-line shop-short" />
                      <div className="shop-skel-line" />
                      <div className="shop-skel-line" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="shop-error" role="alert">{error}</div>
              ) : filteredProducts.length === 0 ? (
                <div className="shop-empty">No products match your filters.</div>
              ) : (
                <motion.div
                  key={`page-${currentPage}`}
                  className="shop-products-grid"
                  initial="hidden"
                  animate="visible"
                  variants={stagger}
                >
                  {paginatedProducts.map((p) => (
                    <motion.article
                      className="product-card hover-lift shop-product-card"
                      key={p._id}
                      aria-label={p.name}
                      role="button"
                      tabIndex={0}
                      onClick={() => openModal(p)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') openModal(p); }}
                      initial={false}
                      variants={fadeUp}
                      whileHover={{ y: -6 }}
                    >
                      <div className="product-image-container shop-product-image-wrap">
                        <LazyLoadImage src={p.image} alt={p.name} className="product-image shop-product-image" effect="blur" />
                        {/* Rating badge */}
                        {typeof p.rating === 'number' && (
                          <div className="shop-rating-badge" aria-label={`Rating ${p.rating} out of 5`}>
                            <FiStar className="shop-star" /> {p.rating.toFixed(1)}
                          </div>
                        )}
                        {/* Quick View removed to simplify product listing */}
                      </div>
                      <div className="product-info shop-product-info">
                        <h3 className="product-name shop-product-name">{p.name}</h3>
                        <div className="shop-product-meta">
                          <span className="shop-chip">{p.measurement}</span>
                          <span className="shop-chip">{p.origin === 'imported' ? 'Imported' : 'Local'}</span>
                          <span className="shop-chip">{p.category}</span>
                        </div>
                        {/* Ratings display */}
                        <div className="shop-product-rating" aria-label={`Rating ${p.rating || 0} out of 5`}>
                          <div className="stars" aria-hidden="true">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span key={i} className={`star ${i < Math.round(p.rating || 0) ? 'filled' : ''}`}>{i < Math.round(p.rating || 0) ? '★' : '☆'}</span>
                            ))}
                          </div>
                          <div className="rating-meta">{p.rating?.toFixed(1) ?? '0.0'} • {Array.isArray((p as any).ratings) ? ((p as any).ratings.length) : 0} reviews</div>
                        </div>
                        {/* Sample review excerpt (first review) */}
                        {Array.isArray((p as any).ratings) && (p as any).ratings.length > 0 && (
                          (() => {
                            const first = (p as any).ratings[0];
                            const r = first?.rating;
                            const star = r?.star ?? 0;
                            const text = r?.review ?? '';
                            const user = first?.userId?.firstname || first?.userId?.name || '';
                            const truncated = text.length > 100 ? text.slice(0, 97) + '...' : text;
                            return (
                              <div className="shop-product-review">
                                <div className="review-stars" aria-hidden="true">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <span key={i} className={`star ${i < Math.round(star) ? 'filled' : ''}`}>{i < Math.round(star) ? '★' : '☆'}</span>
                                  ))}
                                </div>
                                <div className="review-text">{truncated}{user ? (<span className="review-by"> — {user}</span>) : null}</div>
                              </div>
                            );
                          })()
                        )}
                        {(() => {
                          const desc = p.description || '';
                          const MAX = 140;
                          const isLong = typeof desc === 'string' && desc.length > MAX;
                          return (
                            <>
                              <p className="product-description shop-product-desc">{!isLong ? desc : `${desc.slice(0, MAX).trim()}…`}</p>
                              {isLong && (
                                <button
                                  className="lp-read-more"
                                  onClick={(e) => { e.stopPropagation(); openModal(p); }}
                                  aria-label={`Read more about ${p.name}`}
                                >
                                  Read more
                                </button>
                              )}
                            </>
                          );
                        })()}
                        <div className="shop-product-footer">
                          <div className="product-price shop-price">₱{p.price.toFixed(2)}</div>
                          <button
                            className="add-to-cart-button shop-cart-button"
                            aria-label={`Add ${p.name} to cart`}
                            onClick={(e) => addToCart(p, e)}
                          >
                            <TbShoppingCartPlus size={18} /> Add to Cart
                          </button>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </motion.div>
              )}
              {/* Pagination Controls */}
              {!isLoading && !error && filteredProducts.length > 0 && (
                <nav className="shop-pagination" aria-label="Pagination">
                  <div className="shop-pagination-status" aria-live="polite">
                    Page {currentPage} of {totalPages}
                  </div>
                  <div className="shop-pagination-controls">
                    <button
                      className="shop-page-button"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      aria-label="Previous page"
                    >
                      Prev
                    </button>
                    <div className="shop-page-numbers">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={`page-${page}`}
                          className={`shop-page-number${page === currentPage ? ' active' : ''}`}
                          onClick={() => setCurrentPage(page)}
                          aria-current={page === currentPage ? 'page' : undefined}
                          aria-label={`Go to page ${page}`}
                        >
                          {page}
                        </button>
                      ))}
                    </div>
                    <button
                      className="shop-page-button"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      aria-label="Next page"
                    >
                      Next
                    </button>
                  </div>
                </nav>
              )}
            </section>
          </section>
        </div>
      </main>
      {activeProduct && (
        <div
          className="shop-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`Product details for ${activeProduct.name}`}
          onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}
        >
          <div className="shop-modal">
            <div className="shop-modal-inner">
              <div className="shop-modal-main">
                {/* Move close inside the visual modal so it sits anchored to the product card */}
                <button className="shop-modal-close" aria-label="Close product details" onClick={closeModal}>
                  <IoIosClose size={24} />
                </button>
                <div className="shop-modal-image-wrap">
                  <LazyLoadImage src={activeProduct.image} alt={activeProduct.name} className="shop-modal-image" effect="blur" />
                </div>
                <div className="shop-modal-details">
                  <h2 className="shop-modal-title">{activeProduct.name}</h2>
                  <div className="shop-modal-rating">
                    <div className="modal-stars" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i} className={`star ${i < Math.round(activeProduct.rating || 0) ? 'filled' : ''}`}>{i < Math.round(activeProduct.rating || 0) ? '★' : '☆'}</span>
                      ))}
                    </div>
                    <div className="modal-rating-meta">{(activeProduct.rating ?? 0).toFixed(1)} • {(Array.isArray((activeProduct as any).ratings) ? (activeProduct as any).ratings.length : 0)} reviews</div>
                  </div>
                  <div className="shop-modal-meta">
                    <span className="shop-chip">{activeProduct.measurement}</span>
                    <span className="shop-chip">{activeProduct.origin === 'imported' ? 'Imported' : 'Local'}</span>
                    <span className="shop-chip">{activeProduct.category}</span>
                  </div>
                  {(() => {
                    const desc = activeProduct.description || '';
                    const MAX = 400;
                    const isLong = typeof desc === 'string' && desc.length > MAX;
                    return (
                      <>
                        <p className="shop-modal-desc">{(!isLong || descExpanded) ? desc : `${desc.slice(0, MAX).trim()}…`}</p>
                        {isLong && !descExpanded && (
                          <button className="modal-read-more" onClick={(e) => { e.stopPropagation(); setDescExpanded(true); }}>Read more</button>
                        )}
                        {isLong && descExpanded && (
                          <button className="modal-read-more" onClick={(e) => { e.stopPropagation(); setDescExpanded(false); }}>Show less</button>
                        )}
                      </>
                    );
                  })()}
                  {/* Visible reviews toggle in product panel */}
                  {Array.isArray((activeProduct as any).ratings) && (activeProduct as any).ratings.length > 0 && (
                    <div className="product-reviews-toggle-wrap">
                      <button className="show-reviews-toggle" onClick={() => setShowModalReviews((s) => !s)}>{showModalReviews ? 'Hide reviews' : `Show reviews (${(activeProduct as any).ratings.length})`}</button>
                    </div>
                  )}
                  <div className="shop-modal-price">₱{activeProduct.price.toFixed(2)}</div>
                  {Array.isArray(activeProduct.variants) && activeProduct.variants.length > 0 && (
                    <div className="shop-modal-variants">
                      <h4 className="shop-modal-section-title">Available variants</h4>
                      <ul className="shop-variant-list">
                        {activeProduct.variants.map((v, idx) => (
                          <li className="shop-variant-item" key={`${activeProduct._id}-variant-${idx}`}>{v}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="shop-modal-actions">
                    <button
                      className="shop-cart-button"
                      aria-label={`Add ${activeProduct.name} to cart`}
                      onClick={(e) => addToCart(activeProduct, e)}
                    >
                      <TbShoppingCartPlus size={18} /> Add to Cart
                    </button>
                  </div>
                </div>
              </div>

              {/* Reviews panel is a sibling so both panels sit side-by-side and are centered */}
              <div className={`shop-modal-reviews-panel ${showModalReviews ? 'open' : ''}`}>
                <div className="shop-modal-reviews-header">
                  <div className="modal-stars" aria-hidden>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i} className={`star ${i < Math.round(activeProduct.rating || 0) ? 'filled' : ''}`}>{i < Math.round(activeProduct.rating || 0) ? '★' : '☆'}</span>
                    ))}
                  </div>
                  <div className="modal-rating-meta">{(activeProduct.rating ?? 0).toFixed(1)} • {(Array.isArray((activeProduct as any).ratings) ? (activeProduct as any).ratings.length : 0)} reviews</div>
                  <button className="show-reviews-toggle small" onClick={() => setShowModalReviews((s) => !s)}>{showModalReviews ? 'Hide' : 'Show'}</button>
                </div>
                <div className="shop-modal-review-list scrollable">
                  {((activeProduct as any).ratings || []).slice(0, 50).map((rv: any, idx: number) => {
                    const r = rv?.rating ?? {};
                    const star = r?.star ?? 0;
                    const txt = r?.review ?? '';
                    const uid = rv?._id ?? `idx-${idx}`;
                    // Build full user name: prefer firstname + lastname, else fallback to name
                    const first = rv?.userId?.firstname;
                    const last = rv?.userId?.lastname;
                    const nameFallback = rv?.userId?.name;
                    const user = first || last ? [first, last].filter(Boolean).join(' ') : (nameFallback || '');
                    const key = `rev-${uid}`;
                    const isExpanded = !!expandedReviews[key];
                    const showToggle = txt && txt.length > 180; // only show toggle for long reviews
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
                            <button
                              className="review-expand-toggle"
                              onClick={() => setExpandedReviews((prev) => ({ ...prev, [key]: !prev[key] }))}
                              aria-expanded={isExpanded}
                            >
                              {isExpanded ? 'Show less' : 'Read more'}
                            </button>
                          )}
                          {user && <div className="review-item-by">— {user}</div>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <GlobalFooter />
    </div>
  );
};

export default ShopPage;