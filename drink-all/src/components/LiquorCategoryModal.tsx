import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';
import { FiX, FiStar, FiShoppingCart, FiAward } from 'react-icons/fi';
import { TbShoppingCartPlus } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { formatMeasurement } from '../types/product';
import ProductModal from './ProductModal';
import '../styles/liquor-category-modal.css';

interface Product {
  _id: string;
  name: string;
  description?: string;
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
  measurement?: string | { num: number; unit: string };
  origin?: 'local' | 'imported';
  isFeatured?: boolean;
}

interface LiquorCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  categoryName: string;
  searchTerms: string[];
  products: Product[];
  directProducts?: any[];
}

const LiquorCategoryModal: React.FC<LiquorCategoryModalProps> = ({
  isOpen,
  onClose,
  categoryName,
  searchTerms,
  products,
  directProducts,
}) => {
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Filter products using the same algorithm as ShopPage
  const filteredProducts = useMemo(() => {
    if (directProducts) return directProducts;

    if (searchTerms.length === 0) return products;

    return products.filter((p) => {
      // Search across all product fields (same as ShopPage)
      const searchableFields = [
        p.name,
        p.description || '',
        p.meta?.category || p.category || '',
        p.meta?.subcategory || '',
        p.meta?.collection || '',
        ...(p.meta?.tags || []),
        typeof p.measurement === 'string'
          ? p.measurement
          : `${(p.measurement as any)?.num || ''}${(p.measurement as any)?.unit || ''}`,
        p.origin || '',
        p.price?.toString() || '',
        p.stock?.toString() || '',
        p.rating?.toString() || '',
      ];

      // Check if product matches ANY of the search terms (OR logic)
      return searchTerms.every((term) =>
        searchableFields.some((field) =>
          String(field).toLowerCase().includes(term.toLowerCase())
        )
      );
    });
  }, [products, searchTerms, directProducts]);

  const formatPrice = (price: number): string => {
    return `₱${price.toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const getRatingDisplay = (rating?: number): number => {
    return rating || 0;
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
  };

  const handleAddToCart = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/shop?product=${product._id}&modal=1`);
  };

//   const handleViewAllInShop = () => {
//     // ShopPage search uses AND logic; to avoid being overly restrictive, pass a primary term only
//     const primary = (searchTerms[0] || '').trim();
//     if (primary) {
//       navigate(`/shop?search=${encodeURIComponent(primary)}`);
//     } else {
//       navigate('/shop');
//     }
//     onClose();
//   };
  const handleViewAllInShop = () => {
    const searchQuery = searchTerms.join(' ');
    navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="liquor-category-modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="liquor-category-modal-container"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="liquor-category-modal-header">
            <div>
              <h2 className="liquor-category-modal-title">{categoryName}</h2>
              <p className="liquor-category-modal-subtitle">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} found
              </p>
            </div>
            <button
              className="liquor-category-modal-close"
              onClick={onClose}
              aria-label="Close modal"
            >
              <FiX size={24} />
            </button>
          </div>

          {/* Products Grid */}
          <div className="liquor-category-modal-content">
            {filteredProducts.length === 0 ? (
              <div className="liquor-category-modal-empty">
                <FiShoppingCart size={48} />
                <p>No products found for this category</p>
                <button
                  className="liquor-category-modal-shop-button"
                  onClick={() => {
                    navigate('/shop');
                    onClose();
                  }}
                >
                  Browse All Products
                </button>
              </div>
            ) : (
              <div className="liquor-category-modal-grid">
                {filteredProducts.map((product) => {
                  const rating = getRatingDisplay(product.rating);
                  const isOutOfStock = typeof product.stock === 'number' && product.stock <= 0;

                  return (
                    <motion.div
                      key={product._id}
                      className={`liquor-category-product-card ${isOutOfStock ? 'out-of-stock' : ''}`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => handleProductClick(product)}
                    >
                      {/* Product Image */}
                      <div className="liquor-category-product-image-wrapper">
                        <LazyLoadImage
                          src={product.image || ''}
                          alt={product.name}
                          className="liquor-category-product-image"
                          effect="blur"
                        />
                        
                        {/* Badges */}
                        <div className="liquor-category-product-badges">
                          {product.isFeatured && (
                            <span className="liquor-category-badge featured">
                              <FiAward size={12} />
                              Featured
                            </span>
                          )}
                          {product.origin && (
                            <span className={`liquor-category-badge origin-${product.origin}`}>
                              {product.origin === 'imported' ? 'Imported' : 'Local'}
                            </span>
                          )}
                        </div>

                        {isOutOfStock && (
                          <div className="liquor-category-out-of-stock-overlay">
                            <span>Out of Stock</span>
                          </div>
                        )}
                      </div>

                      {/* Product Info */}
                      <div className="liquor-category-product-content">
                        <h3 className="liquor-category-product-name">{product.name}</h3>

                        {/* Rating */}
                        <div className="liquor-category-product-rating">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <FiStar
                              key={i}
                              size={14}
                              className={i < Math.round(rating) ? 'filled' : 'empty'}
                            />
                          ))}
                          <span className="rating-value">{rating.toFixed(1)}</span>
                        </div>

                        {/* Description */}
                        {product.description && (
                          <p className="liquor-category-product-description">
                            {product.description}
                          </p>
                        )}

                        {/* Measurement */}
                        {product.measurement && (
                          <div className="liquor-category-product-measurement">
                            <FiShoppingCart size={12} />
                            {formatMeasurement(product.measurement)}
                          </div>
                        )}

                        {/* Price & CTA */}
                        <div className="liquor-category-product-footer">
                          <div className="liquor-category-product-price">
                            {formatPrice(product.price)}
                          </div>
                          {!isOutOfStock && (
                            <motion.button
                              className="liquor-category-add-to-cart"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={(e) => handleAddToCart(product, e)}
                              aria-label={`Add ${product.name} to cart`}
                            >
                              <TbShoppingCartPlus size={18} />
                            </motion.button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          {filteredProducts.length > 0 && (
            <div className="liquor-category-modal-footer">
              <button
                className="liquor-category-modal-view-all"
                onClick={handleViewAllInShop}
              >
                View All in Shop
              </button>
            </div>
          )}

          {/* Product Detail Modal - Rendered inside the modal container */}
          {selectedProduct && (
            <ProductModal
              product={selectedProduct}
              onClose={() => setSelectedProduct(null)}
              initialShowReviews={false}
            />
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default LiquorCategoryModal;
