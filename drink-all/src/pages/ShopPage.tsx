import { useEffect, useMemo, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { FiStar, FiFilter, FiSearch, FiAward, FiShield, FiTruck } from 'react-icons/fi';
// import { CiShop } from 'react-icons/ci';
import { TbShoppingCartPlus } from "react-icons/tb";
import { FiCheck } from 'react-icons/fi';
import { useNavigate, useLocation } from 'react-router-dom';
import toast, { Toaster, ToastBar } from 'react-hot-toast';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import ProductModal from '../components/ProductModal';
// import getReviewerName from '../utils/getReviewerName';
import parseMeasurementToMl from '../utils/volume';
import { API_BASE_URL } from '../utils/apiService';
import { getMaybeStale, setCached } from '../utils/cache';
import { useProducts } from '../utils/productContext';
import { useCart } from '../utils/cartContext';
import { normalizeProduct } from '../types/product';
import '../styles/shop.css';
// Reuse product card visuals/animations from landing page for consistency
import '../styles/landingPage.css';

interface Product {
  _id: string;
  name: string;
  description: string;
  // legacy flat category retained for transition
  category?: 'beer' | 'wine' | 'spirits' | 'non-alcoholic';
  meta?: { category?: 'beer' | 'wine' | 'spirits' | 'non-alcoholic'; subcategory?: string; collection?: string; tags?: string[] };
  price: number;
  image: string;
  stock?: number;
  rating?: number; // 0-5
  measurement: string | { num: number; unit: string }; // e.g. 750ml or structured
  origin: 'local' | 'imported';
  variants?: string[]; // optional variants if applicable
}

type SortOption = 'relevance' | 'price_asc' | 'price_desc' | 'rating_desc' | 'name_asc' | 'name_desc';

const ShopPage: React.FC = () => {
  const { products: ctxProducts } = useProducts() || { products: [] };
  const [products, setProducts] = useState<Product[]>(() => (ctxProducts && ctxProducts.length > 0 ? (ctxProducts as Product[]) : []));
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [showModalReviews, setShowModalReviews] = useState(false);
  const { addToCart: addToCartApi } = useCart();
  const [cartError, setCartError] = useState<string | null>(null);
  const [guestCartItem, setGuestCartItem] = useState<Product | null>(null);
  const [addingToCartId, setAddingToCartId] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [mergeInfo, setMergeInfo] = useState<{ count?: number; total?: number } | null>(null);
  // Filters visibility
  const [showFilters, setShowFilters] = useState(false);
  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const PRODUCTS_PER_PAGE = 16; // 4 lanes x 4 rows

  // Controls
  const [search, setSearch] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string>('all');
  const [selectedOrigins, setSelectedOrigins] = useState<string>('all');
  const [selectedCollection, setSelectedCollection] = useState<string>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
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
    products.forEach((p) => set.add((p.meta?.category || p.category) as string));
    return Array.from(set);
  }, [products]);

  const origins = useMemo(() => ['local', 'imported'], []);

  const collections = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.meta?.collection) {
        // Only include collections from selected categories
        if (selectedCategories.length > 0 && selectedCategories.includes((p.meta?.category || p.category) as string)) {
          set.add(p.meta.collection);
        }
      }
    });
    return Array.from(set).sort();
  }, [products, selectedCategories]);

  const subcategories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.meta?.subcategory) {
        // Only include subcategories from selected categories
        if (selectedCategories.length > 0 && selectedCategories.includes((p.meta?.category || p.category) as string)) {
          set.add(p.meta.subcategory);
        }
      }
    });
    return Array.from(set).sort();
  }, [products, selectedCategories]);

  const effectivePriceMin = typeof priceMin === 'number' ? priceMin : 0;
  const effectivePriceMax = typeof priceMax === 'number' ? priceMax : Number.POSITIVE_INFINITY;

  // Smart caching: show cached products instantly and revalidate in background
  useEffect(() => {
    let alive = true;

  const SHOP_CACHE_KEY = 'shop_products_v2';
    const SHOP_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

    const load = async () => {
      const { data: cached } = getMaybeStale<Product[]>(SHOP_CACHE_KEY);
      if (ctxProducts && ctxProducts.length > 0) {
        // ProductProvider already populated products
        if (alive) {
          // Provider already normalizes, but normalize defensively
          const normalized = (ctxProducts as Product[]).map((p:any) => normalizeProduct(p)) as unknown as Product[];
          setProducts(normalized);
          setIsLoading(false);
        }
        return;
      }
      if (cached && alive) {
        const normalized = (cached as any[]).map((p:any) => normalizeProduct(p)) as unknown as Product[];
        setProducts(normalized);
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
  const listRaw: any[] = Array.isArray(data?.data) ? data.data : [];
  const list: Product[] = listRaw.map((p:any) => normalizeProduct(p)) as unknown as Product[];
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

  // If navigated from Landing with a product id in the query, open its modal
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const productId = params.get('product');
    const modal = params.get('modal');
    if (productId && modal && products.length > 0) {
      const p = products.find((it) => it._id === productId);
      if (p) openModal(p);
    }
    // Also support a `search` query param so external links can prefill the search box
    const q = params.get('search');
    if (q) {
      setSearch(q);
      // focus the search input for better UX
      setTimeout(() => {
        try { searchInputRef.current?.focus(); } catch {};
      }, 50);
    }
  }, [location.search, products]);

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
      // Split search query into individual terms for flexible matching
      const searchTerms = q.split(/\s+/).filter(term => term.length > 0);

      list = list.filter((p) => {
        // Search across all product fields
        const searchableFields = [
          p.name,
          p.description || '',
          p.meta?.category || p.category || '',
          p.meta?.subcategory || '',
          p.meta?.collection || '',
          ...(p.meta?.tags || []),
          typeof p.measurement === 'string' ? p.measurement : `${(p.measurement as any)?.num || ''}${(p.measurement as any)?.unit || ''}`,
          p.origin || '',
          p.price?.toString() || '',
          p.stock?.toString() || '',
          p.rating?.toString() || ''
        ];

        // Check if product matches ALL of the search terms
        return searchTerms.every(term =>
          searchableFields.some(field =>
            String(field).toLowerCase().includes(term)
          )
        );
      });
    }
    // Category filter
    if (selectedCategories !== 'all') {
      list = list.filter((p) => selectedCategories === (p.meta?.category || p.category));
    }
    // Origin filter
    if (selectedOrigins !== 'all') {
      list = list.filter((p) => selectedOrigins === p.origin);
    }
    // Collection filter
    if (selectedCollection !== 'all') {
      list = list.filter((p) => p.meta?.collection === selectedCollection);
    }
    // Subcategory filter
    if (selectedSubcategory !== 'all') {
      list = list.filter((p) => p.meta?.subcategory === selectedSubcategory);
    }
    // Price filter
    list = list.filter((p) => p.price >= effectivePriceMin && p.price <= effectivePriceMax);
    // Rating filter
    list = list.filter((p) => (p.rating ?? 0) >= ratingMin);
    
    // Separate in-stock and out-of-stock products
    const inStock: Product[] = [];
    const outOfStock: Product[] = [];
    
    list.forEach((p) => {
      const isOutOfStock = typeof p.stock === 'number' && p.stock <= 0;
      if (isOutOfStock) {
        outOfStock.push(p);
      } else {
        inStock.push(p);
      }
    });
    
    // Sorting function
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
    
    // Sort both lists separately
    inStock.sort(cmp);
    outOfStock.sort(cmp);
    
    // Return in-stock products first, then out-of-stock products at the end
    return [...inStock, ...outOfStock];
  }, [products, search, selectedCategories, selectedOrigins, selectedCollection, selectedSubcategory, effectivePriceMin, effectivePriceMax, ratingMin, sort]);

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

  // Reset collection and subcategory when categories change
  useEffect(() => {
    if (selectedCategories === 'all') {
      setSelectedCollection('all');
      setSelectedSubcategory('all');
    }
  }, [selectedCategories]);

  // Clamp currentPage to available totalPages when data changes
  useEffect(() => {
    setCurrentPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  const resetFilters = () => {
    setSelectedCategories('all');
    setSelectedOrigins('all');
    setSelectedCollection('all');
    setSelectedSubcategory('all');
    setPriceMin('');
    setPriceMax('');
    setRatingMin(0);
    setSort('relevance');
  };

  const openModal = (product: Product) => {
    setActiveProduct(product);
    setShowModalReviews(false);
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
    if (addingToCartId === product._id) return; // Prevent spam clicking
    
    setCartError(null);
    setAddingToCartId(product._id);
    
    try {
      const token = !!localStorage.getItem('accessToken');
      if (!token) {
        // Simulate brief delay for visual feedback
        await new Promise(resolve => setTimeout(resolve, 300));
        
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
        // Auto-select the newly added item
        try {
          const rawSelections = localStorage.getItem('selectedCartItemIds');
          const selections = rawSelections ? JSON.parse(rawSelections) : [];
          if (!selections.includes(product._id)) {
            selections.push(product._id);
            localStorage.setItem('selectedCartItemIds', JSON.stringify(selections));
          }
        } catch {}
        toast.success(`${product.name} added to cart (guest)`, {
          icon: <FiCheck />,
          style: {
            background: '#10B981',
            color: 'white',
          },
          duration: 4000,
        });
        setGuestCartItem(product);
      } else {
        await addToCartApi(product._id, 1);
        toast.success(`${product.name} added to cart`, {
          icon: <FiCheck />,
          style: {
            background: '#10B981',
            color: 'white',
          },
          duration: 4000,
        });
      }
    } catch (err) {
      const message = (err as Error)?.message || 'Failed to add to cart';
      setCartError(message);
      toast.error(message, {
        style: {
          background: '#EF4444',
          color: 'white',
        },
      });
      setTimeout(() => setCartError(null), 3000);
    } finally {
      setAddingToCartId(null);
    }
  };

  return (
    <div className="shop-page">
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
      <GlobalHeader />

      {/* Luxury Shop Hero Section */}
      <motion.section
        className="shop-hero"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="shop-hero-background">
          <motion.div
            className="hero-gradient-overlay"
            animate={{
              background: [
                'linear-gradient(45deg, rgba(139, 69, 19, 0.4), rgba(212, 175, 55, 0.3))',
                'linear-gradient(135deg, rgba(128, 0, 32, 0.4), rgba(255, 140, 0, 0.3))',
                'linear-gradient(225deg, rgba(34, 139, 34, 0.4), rgba(212, 175, 55, 0.3))',
                'linear-gradient(315deg, rgba(139, 69, 19, 0.4), rgba(128, 0, 32, 0.3))'
              ]
            }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        <div className="shop-hero-content">
          <motion.div
            className="shop-hero-text"
            initial="hidden"
            animate="visible"
            variants={stagger}
          >
            <motion.h1
              className="shop-hero-title"
              variants={fadeUp}
            >
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                Premium Liquors
              </motion.span>
              <motion.span
                className="shop-hero-title-accent"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.6, type: 'spring', stiffness: 100 }}
              >
                Collection
              </motion.span>
            </motion.h1>

            <motion.p
              className="shop-hero-subtitle"
              variants={fadeUp}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1 }}
            >
              Discover our meticulously curated selection of luxury liquors
              from renowned distilleries around the world.
            </motion.p>

            <motion.div
              className="shop-trust-badges"
              variants={fadeUp}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1.2 }}
            >
              <div className="trust-badge">
                <FiAward className="trust-icon" />
                <span>Premium Quality</span>
              </div>
              <div className="trust-badge">
                <FiShield className="trust-icon" />
                <span>Authentic Products</span>
              </div>
              <div className="trust-badge">
                <FiTruck className="trust-icon" />
                <span>Fast Delivery</span>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            className="shop-hero-stats"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 1.4 }}
          >
            <div className="stat-item">
              <div className="stat-number">500+</div>
              <div className="stat-label">Premium Products</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">50+</div>
              <div className="stat-label">Worldwide Brands</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">4.9★</div>
              <div className="stat-label">Customer Rating</div>
            </div>
          </motion.div>
        </div>

        {/* Floating decorative elements */}
        <div className="shop-floating-elements">
          <motion.div
            className="floating-orb orb-1"
            animate={{
              x: [0, 60, -40, 0],
              y: [0, -40, 30, 0],
              scale: [1, 1.2, 0.8, 1],
              rotate: [0, 90, 180, 360]
            }}
            transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="floating-orb orb-2"
            animate={{
              x: [0, -50, 30, 0],
              y: [0, 35, -25, 0],
              scale: [1, 0.7, 1.3, 1],
              rotate: [360, 270, 180, 0]
            }}
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </motion.section>

      <main className="shop-content">
      <div className="shop-container">
        {cartError && (
          <div className="shop-error-banner" role="alert" aria-live="assertive">{cartError}</div>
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

          <section className="shop-controls" aria-label="Search and sorting">
            <div className="shop-search-bar">
              <FiSearch className="shop-search-icon" aria-hidden="true" />
              <input
                type="text"
                ref={searchInputRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, category, tags, measurement, etc."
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

            <button className="shop-toggle-filters" onClick={() => setShowFilters(!showFilters)} aria-label={showFilters ? 'Hide filters' : 'Show filters'}>
              <FiFilter /> {showFilters ? 'Hide' : 'Show'} Filters
            </button>
          </section>

          <section className={`shop-body ${showFilters ? '' : 'filters-hidden'}`}>
            <aside className={`shop-filters ${showFilters ? '' : 'hidden'}`} aria-label="Filters">
              <div className="shop-filters-header"><FiFilter /> Filters</div>
              <div className="shop-filter-group">
                <h4 className="shop-filter-title">Category</h4>
                <div className="shop-select-wrapper">
                  <select
                    value={selectedCategories}
                    aria-label="Category filter"
                    onMouseDown={(e) => {
                      const select = e.currentTarget;
                      const wrapper = select.parentElement;
                      // Toggle the open class
                      if (wrapper?.classList.contains('open')) {
                        wrapper.classList.remove('open');
                      } else {
                        wrapper?.classList.add('open');
                      }
                    }}
                    onBlur={(e) => {
                      // Remove open class when dropdown loses focus
                      e.currentTarget.parentElement?.classList.remove('open');
                    }}
                    onChange={(e) => {
                      setSelectedCategories(e.target.value);
                      // Remove open class after selection
                      e.currentTarget.parentElement?.classList.remove('open');
                    }}
                  >
                    <option value="all">All Categories</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="shop-filter-group">
                <h4 className="shop-filter-title">Origin</h4>
                <div className="shop-select-wrapper">
                  <select
                    value={selectedOrigins}
                    aria-label="Origin filter"
                    onMouseDown={(e) => {
                      const select = e.currentTarget;
                      const wrapper = select.parentElement;
                      // Toggle the open class
                      if (wrapper?.classList.contains('open')) {
                        wrapper.classList.remove('open');
                      } else {
                        wrapper?.classList.add('open');
                      }
                    }}
                    onBlur={(e) => {
                      // Remove open class when dropdown loses focus
                      e.currentTarget.parentElement?.classList.remove('open');
                    }}
                    onChange={(e) => {
                      setSelectedOrigins(e.target.value);
                      // Remove open class after selection
                      e.currentTarget.parentElement?.classList.remove('open');
                    }}
                  >
                    <option value="all">All Origins</option>
                    {origins.map((origin) => (
                      <option key={origin} value={origin}>
                        {origin.charAt(0).toUpperCase() + origin.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedCategories !== 'all' && (
                <>
                  <div className="shop-filter-group">
                    <h4 className="shop-filter-title">Collection</h4>
                    <div className="shop-select-wrapper">
                      <select
                        value={selectedCollection}
                        aria-label="Collection filter"
                        onMouseDown={(e) => {
                          const select = e.currentTarget;
                          const wrapper = select.parentElement;
                          // Toggle the open class
                          if (wrapper?.classList.contains('open')) {
                            wrapper.classList.remove('open');
                          } else {
                            wrapper?.classList.add('open');
                          }
                        }}
                        onBlur={(e) => {
                          // Remove open class when dropdown loses focus
                          e.currentTarget.parentElement?.classList.remove('open');
                        }}
                        onChange={(e) => {
                          setSelectedCollection(e.target.value);
                          // Remove open class after selection
                          e.currentTarget.parentElement?.classList.remove('open');
                        }}
                      >
                        <option value="all">All Collections</option>
                        {collections.map((collection) => (
                          <option key={collection} value={collection}>
                            {collection.charAt(0).toUpperCase() + collection.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="shop-filter-group">
                    <h4 className="shop-filter-title">Subcategory</h4>
                    <div className="shop-select-wrapper">
                      <select
                        value={selectedSubcategory}
                        aria-label="Subcategory filter"
                        onMouseDown={(e) => {
                          const select = e.currentTarget;
                          const wrapper = select.parentElement;
                          // Toggle the open class
                          if (wrapper?.classList.contains('open')) {
                            wrapper.classList.remove('open');
                          } else {
                            wrapper?.classList.add('open');
                          }
                        }}
                        onBlur={(e) => {
                          // Remove open class when dropdown loses focus
                          e.currentTarget.parentElement?.classList.remove('open');
                        }}
                        onChange={(e) => {
                          setSelectedSubcategory(e.target.value);
                          // Remove open class after selection
                          e.currentTarget.parentElement?.classList.remove('open');
                        }}
                      >
                        <option value="all">All Subcategories</option>
                        {subcategories.map((subcategory) => (
                          <option key={subcategory} value={subcategory}>
                            {subcategory.charAt(0).toUpperCase() + subcategory.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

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
                <div className="shop-select-wrapper">
                  <select 
                    value={ratingMin} 
                    aria-label="Minimum rating"
                    onMouseDown={(e) => {
                      const select = e.currentTarget;
                      const wrapper = select.parentElement;
                      // Toggle the open class
                      if (wrapper?.classList.contains('open')) {
                        wrapper.classList.remove('open');
                      } else {
                        wrapper?.classList.add('open');
                      }
                    }}
                    onBlur={(e) => {
                      // Remove open class when dropdown loses focus
                      e.currentTarget.parentElement?.classList.remove('open');
                    }}
                    onChange={(e) => {
                      setRatingMin(Number(e.target.value));
                      // Remove open class after selection
                      e.currentTarget.parentElement?.classList.remove('open');
                    }}
                  >
                    <option value={0}>All ratings</option>
                    <option value={1}>1+</option>
                    <option value={2}>2+</option>
                    <option value={3}>3+</option>
                    <option value={4}>4+</option>
                  </select>
                </div>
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
                  {paginatedProducts.map((p) => {
                    const vol = parseMeasurementToMl(p.measurement as any, (p.meta?.category || p.category) as string);
                    const shotsLabel = vol.shots ? `≈ ${vol.shots} shot${vol.shots > 1 ? 's' : ''}` : null;
                    const isOutOfStock = typeof p.stock === 'number' ? p.stock <= 0 : false;
                    return (
                    <motion.article
                      className={`product-card hover-lift shop-product-card${isOutOfStock ? ' out-of-stock' : ''}`}
                      key={p._id}
                      aria-label={p.name}
                      role={isOutOfStock ? undefined : 'button'}
                      tabIndex={isOutOfStock ? -1 : 0}
                      onClick={isOutOfStock ? undefined : () => openModal(p)}
                      onKeyDown={(e) => { if (!isOutOfStock && (e.key === 'Enter' || e.key === ' ')) openModal(p); }}
                      aria-disabled={isOutOfStock}
                      initial={false}
                      variants={fadeUp}
                      whileHover={isOutOfStock ? {} : { y: -6 }}
                      style={isOutOfStock ? { pointerEvents: 'none' } : undefined}
                    >
                      <div className="product-image-container shop-product-image-wrap">
                        <LazyLoadImage src={p.image} alt={p.name} className="product-image shop-product-image" effect="blur" />
                        {/* Rating badge */}
                        {typeof p.rating === 'number' && (
                          <div className="shop-rating-badge" aria-label={`Rating ${p.rating} out of 5`}>
                            <FiStar className="shop-star" /> {p.rating.toFixed(1)}
                          </div>
                        )}
                        {/* Out of Stock overlay */}
                        {isOutOfStock && (
                          <div className="shop-oos-overlay" aria-label="Out of Stock">
                            <span className="shop-oos-text">Out of Stock</span>
                          </div>
                        )}
                        {/* Quick View removed to simplify product listing */}
                      </div>
                      <div className="product-info shop-product-info">
                        <h3 className="product-name shop-product-name">{p.name}</h3>
                        <div className="shop-product-meta">
                          <span className="shop-chip">{typeof p.measurement === 'string' ? p.measurement : `${(p.measurement as any).num}${(p.measurement as any).unit}`}</span>
                          {shotsLabel && <span className="shop-chip">{shotsLabel}</span>}
                          <span className="shop-chip">{p.origin === 'imported' ? 'Imported' : 'Local'}</span>
                          <span className="shop-chip">{p.meta?.category || p.category}</span>
                          {p.meta?.subcategory && <span className="shop-chip">{p.meta.subcategory}</span>}
                          {p.meta?.collection && <span className="shop-chip">{p.meta.collection}</span>}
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
                        {/* {Array.isArray((p as any).ratings) && (p as any).ratings.length > 0 && (
                          (() => {
                            const first = (p as any).ratings[0];
                            const r = first?.rating;
                            const star = r?.star ?? 0;
                            const text = r?.review ?? '';
                            // Use helper to extract reviewer name across different backend shapes
                            const user = getReviewerName(first) || '';
                            const truncated = text.length > 100 ? text.slice(0, 97) + '...' : text;
                            return (
                              <div className="shop-product-review">
                                <div className="review-stars" aria-hidden="true">
                                  {Array.from({ length: 5 }).map((_, i) => (
                                    <span key={i} className={`star ${i < Math.round(star) ? 'filled' : ''}`}>{i < Math.round(star) ? '★' : '☆'}</span>
                                  ))}
                                </div>
                                <div className="review-text">{truncated}{user ? (<span className="review-by"> {user}</span>) : null}</div>
                              </div>
                            );
                          })()
                        )} */}
                        <div className="shop-product-footer">
                          <div className="product-price shop-price">₱{p.price.toFixed(2)}</div>
                          <button
                            className={`add-to-cart-button shop-cart-button ${addingToCartId === p._id ? 'loading' : ''}`}
                            aria-label={`Add ${p.name} to cart`}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (!isOutOfStock && addingToCartId !== p._id) {
                                addToCart(p, e);
                              }
                            }}
                            disabled={isOutOfStock || addingToCartId === p._id}
                            aria-disabled={isOutOfStock || addingToCartId === p._id}
                          >
                            {addingToCartId === p._id ? (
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
                      </div>
                    </motion.article>
                    );
                  })}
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
        <ProductModal product={activeProduct} onClose={closeModal} initialShowReviews={showModalReviews} />
      )}
      <GlobalFooter />
    </div>
  );
};

export default ShopPage;